import assert from "node:assert/strict";
import { test } from "node:test";

import { computeMonth, type LedgerInput } from "./ledger.ts";
import { paymentState, sessionMoney } from "./session-money.ts";

type Over = { attendeeIds?: string[]; hostId?: string | null; status?: "played" | "cancelled"; expense?: number; paid?: Record<string, number>; reported?: boolean };

/** Lan hosts and paid the court (120k); Tùng bought shuttles (40k); the total is split among who came. */
function money({ attendeeIds = ["lan", "tung", "an", "mai"], hostId = "lan", status = "played", expense = 40000, paid = {}, reported }: Over = {}) {
  const payments = Object.entries(paid).map(([memberId, amount]) => ({ sessionId: "s", memberId, amount, status: reported ? "reported" : "confirmed" }));
  const input: LedgerInput = {
    feeMode: "fixed",
    shortfallMode: "none",
    maleFee: 40000,
    femaleFee: 30000,
    monthHostId: null,
    members: ["lan", "tung", "an", "mai"].map((id) => ({ id, gender: "nam" })),
    sessions: [{ id: "s", mode: "total", courtFee: 120000, hostId, status, attendeeIds }],
    expenses: expense ? [{ id: "e", amount: expense, payerId: "tung", sessionId: "s" }] : [],
    payments,
  };
  return {
    ledger: computeMonth(input),
    ...sessionMoney(
      { expenses: input.expenses.map((e) => ({ sessionId: e.sessionId, payerMemberId: e.payerId, amount: e.amount })), payments, ledger: computeMonth(input) },
      { id: "s", hostMemberId: hostId, courtFee: 120000, attendeeIds },
    ),
  };
}
const byMember = (r: ReturnType<typeof money>) => Object.fromEntries(r.transfers.map((t) => [t.memberId, [t.need, t.paid]]));

test("everyone settles with the host, who is not listed", () => {
  // 160k over 4 people: 40k each. Tùng already spent his 40k.
  assert.deepEqual(byMember(money()), { an: [40000, 0], mai: [40000, 0] });
  // Tùng spent 80k of 200k (50k each): the host owes him 30k
  assert.deepEqual(byMember(money({ expense: 80000 })), { tung: [-30000, 0], an: [50000, 0], mai: [50000, 0] });
});

test("the transfers leave the host with exactly what they are owed", () => {
  const { lines, transfers } = money({ expense: 80000 });
  const host = lines.find((l) => l.id === "lan")!;
  assert.equal(transfers.reduce((sum, t) => sum + t.need, 0), host.spent - host.owed);
});

test("a marked transfer keeps its amount when the cost changes later", () => {
  assert.deepEqual(byMember(money({ paid: { an: 40000 } })), { an: [40000, 40000], mai: [40000, 0] });
  // A dearer session: An is 10k short
  assert.deepEqual(byMember(money({ expense: 80000, paid: { an: 40000 } })).an, [50000, 40000]);
});

test("money from someone who did not come after all, or from a cancelled session, has to go back", () => {
  assert.deepEqual(byMember(money({ attendeeIds: ["lan", "tung", "mai"], paid: { an: 40000 } })).an, [0, 40000]);
  assert.deepEqual(byMember(money({ status: "cancelled", expense: 0, paid: { an: 40000 } })), { an: [0, 40000] });
});

test("nothing to move without attendance; reported payments are not marks", () => {
  assert.deepEqual(byMember(money({ attendeeIds: [] })), {});
  assert.deepEqual(byMember(money({ paid: { an: 40000 }, reported: true })).an, [40000, 0]);
});

test("once all is marked, the month's ledger has every balance at zero", () => {
  const { ledger } = money({ expense: 80000, paid: { tung: -30000, an: 50000, mai: 50000 } });
  assert.deepEqual(ledger.members.map((m) => m.balance), [0, 0, 0, 0]);
});

test("payment is due through its last day, then overdue, and done once everyone paid the host", () => {
  const { transfers } = money({ expense: 80000, paid: { an: 50000 } });
  assert.deepEqual(paymentState(null, transfers, "2026-12-24"), { kind: "none", waiting: 1, amount: 50000 });
  assert.equal(paymentState("2026-12-24", transfers, "2026-12-24").kind, "due");
  assert.equal(paymentState("2026-12-24", transfers, "2026-12-25").kind, "overdue");
  // Tùng still gets money back from the host: that is not a payment people are late with
  const all = money({ expense: 80000, paid: { an: 50000, mai: 50000 } }).transfers;
  assert.deepEqual(paymentState("2026-12-24", all, "2026-12-25"), { kind: "paid", waiting: 0, amount: 0 });
  assert.equal(paymentState("2026-12-24", [], "2026-12-25").kind, "none");
  // Paid without being asked is still paid; nobody owing anything is not
  assert.equal(paymentState(null, all, "2026-12-25").kind, "paid");
  assert.equal(paymentState(null, all.filter((t) => t.need < 0), "2026-12-25").kind, "none");
  assert.equal(paymentState(null, [], "2026-12-25").kind, "none");
});
