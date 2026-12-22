import assert from "node:assert/strict";
import { test } from "node:test";

import { computeMonth, type LedgerInput } from "./ledger.ts";
import { JULY_EXPENSES, JULY_MEMBERS, JULY_SESSIONS } from "./fixtures/july-2026.ts";

const base = (over: Partial<LedgerInput> = {}): LedgerInput => ({
  feeMode: "fixed",
  shortfallMode: "none",
  maleFee: 40000,
  femaleFee: 30000,
  monthHostId: "minh",
  members: JULY_MEMBERS,
  sessions: JULY_SESSIONS,
  expenses: JULY_EXPENSES,
  payments: [],
  ...over,
});

const byId = <T extends { memberId: string }>(rows: T[], id: string) => rows.find((r) => r.memberId === id)!;

test("fixed fee reproduces the Excel totals of July", () => {
  const r = computeMonth(base());
  assert.equal(r.totals.lessons, 38);
  assert.equal(r.totals.sessionsWithPlayers, 14);
  assert.equal(r.totals.courtCost, 1680000);
  assert.equal(r.totals.monthExpense, 635000);
  assert.equal(r.totals.totalCost, 2315000);
  assert.equal(r.totals.totalFee, 1370000);
  assert.equal(r.totals.net, -945000);
  assert.equal(r.totals.shortfall, 945000);
  assert.deepEqual(r.totals.breakEven, { male: 67600, female: 50700 });
});

test("fixed fee per member matches column S of the sheet", () => {
  const r = computeMonth(base());
  const owed = (id: string) => byId(r.members, id).owed;
  assert.equal(owed("minh"), 360000);
  assert.equal(owed("hung"), 320000);
  assert.equal(owed("tuan"), 240000);
  assert.equal(owed("lan"), 180000);
  assert.equal(owed("hoa"), 150000);
  assert.equal(owed("trang"), 120000);
});

test("fixed fee per day: 13/07 has 2 men and 2 women, fee 140.000", () => {
  const r = computeMonth(base());
  const day = r.days.find((d) => d.sessionId === "s1307")!;
  assert.equal(day.attendeeCount, 4);
  assert.equal(day.males, 2);
  assert.equal(day.females, 2);
  assert.equal(day.feeIncome, 140000);
  assert.equal(day.dayCost, 186842);
  assert.equal(day.feeIncome - day.dayCost, -46842);
});

test("fixed fee: every day is a loss, between −46.842 and −83.421", () => {
  const r = computeMonth(base());
  const gaps = r.days.map((d) => d.feeIncome - d.dayCost);
  assert.ok(gaps.every((g) => g < 0));
  assert.equal(Math.max(...gaps), -46842);
  assert.equal(Math.min(...gaps), -83421);
});

test("shortfall split: members pay the 945.000 gap by attendance, totals reach the full cost", () => {
  const r = computeMonth(base({ shortfallMode: "split" }));
  const owedSum = r.members.reduce((s, m) => s + m.owed, 0);
  assert.equal(owedSum, 2315000);
});

test("actual split: total owed equals the full cost; per member close to column in the plan", () => {
  const r = computeMonth(base({ feeMode: "actual" }));
  assert.equal(r.members.reduce((s, m) => s + m.owed, 0), 2315000);
  assert.ok(Math.abs(byId(r.members, "minh").owed - 540395) <= 20);
  assert.ok(Math.abs(byId(r.members, "hung").owed - 503684) <= 20);
  assert.ok(Math.abs(byId(r.members, "trang").owed - 236842) <= 20);
});

test("actual split: a day with 4 players costs 186.842 and each owes about 46.711", () => {
  const r = computeMonth(base({ feeMode: "actual" }));
  const day = r.days.find((d) => d.sessionId === "s1307")!;
  assert.ok(Math.abs(day.dayCost - 186842) <= 1);
  for (const line of day.members.filter((l) => l.owed > 0)) {
    assert.ok(Math.abs(line.owed - 46711) <= 1);
  }
});

test("every day closes to zero including the host's fund", () => {
  for (const mode of ["fixed", "actual"] as const) {
    const r = computeMonth(base({ feeMode: mode, shortfallMode: "split", payments: [{ memberId: "lan", sessionId: "s0107", amount: 30000 }] }));
    for (const d of r.days) {
      assert.equal(d.members.reduce((s, l) => s + l.balance, 0), 0, `${mode} ${d.sessionId}`);
    }
  }
});

test("month balances sum to zero and transfers clear every due", () => {
  const r = computeMonth(base({ feeMode: "actual", payments: [{ memberId: "hoa", sessionId: "s1007", amount: 60000 }] }));
  assert.equal(r.members.reduce((s, m) => s + m.balance, 0), 0);
  assert.equal(r.members.reduce((s, m) => s + m.due, 0), 0);
  const net = new Map(r.members.map((m) => [m.memberId, m.due]));
  for (const t of r.transfers) {
    net.set(t.fromId, (net.get(t.fromId) ?? 0) + t.amount);
    net.set(t.toId, (net.get(t.toId) ?? 0) - t.amount);
  }
  for (const v of net.values()) assert.equal(v, 0);
});

test("month-wide expense: shares over sessions add up to the expense", () => {
  const r = computeMonth(base());
  assert.equal(r.days.reduce((s, d) => s + d.monthShare, 0), 635000);
});

test("cancelled sessions cost nothing and are excluded", () => {
  const sessions = JULY_SESSIONS.map((s) => (s.id === "s1307" ? { ...s, status: "cancelled" as const } : s));
  const r = computeMonth(base({ sessions }));
  assert.equal(r.totals.sessionsWithPlayers, 13);
  assert.equal(r.totals.courtCost, 1560000);
  assert.equal(r.days.some((d) => d.sessionId === "s1307"), false);
});

test("expense without a known payer: cost is shared, nobody is credited, and it is reported", () => {
  const expenses = JULY_EXPENSES.map((e) => ({ ...e, payerId: null }));
  const r = computeMonth(base({ feeMode: "actual", expenses }));
  assert.equal(r.unassignedPayer, 635000);
  assert.equal(r.members.reduce((s, m) => s + m.advanced, 0), 1680000);
  assert.equal(r.members.reduce((s, m) => s + m.owed, 0), 2315000);
});

test("month-wide expense with no attendance is reported as unallocated", () => {
  const sessions = JULY_SESSIONS.map((s) => ({ ...s, attendeeIds: [] }));
  const r = computeMonth(base({ sessions }));
  assert.equal(r.unallocated, 635000);
});

test("each session can have its own fees: equal in one, by gender in another", () => {
  const sessions = [
    { id: "a", courtFee: 120000, hostId: "minh", status: "played" as const, attendeeIds: ["minh", "lan"], maleFee: 50000, femaleFee: 50000 },
    { id: "b", courtFee: 120000, hostId: "minh", status: "played" as const, attendeeIds: ["minh", "lan"], maleFee: 40000, femaleFee: 25000 },
  ];
  const r = computeMonth({ ...base(), sessions, expenses: [], feeMode: "fixed" as const });
  assert.equal(byId(r.members, "minh").owed, 90000, "nam: 50k in buổi A, 40k in buổi B");
  assert.equal(byId(r.members, "lan").owed, 75000, "nữ: 50k in buổi A, 25k in buổi B");
  assert.equal(r.totals.totalFee, 165000);
});

test("total split: court + the session's own expenses, shared equally by attendees; month-wide items not charged here", () => {
  const sessions = [
    { id: "t", courtFee: 120000, hostId: "minh", status: "played" as const, attendeeIds: ["minh", "hung", "lan"], mode: "total" as const },
  ];
  const expenses = [
    { id: "n", amount: 60000, payerId: "hung", sessionId: "t" },
    { id: "cau", amount: 420000, payerId: "lan", sessionId: null },
  ];
  const r = computeMonth({ ...base(), sessions, expenses, feeMode: "fixed" as const });
  assert.equal(byId(r.members, "minh").owed, 60000);
  assert.equal(byId(r.members, "hung").owed, 60000);
  assert.equal(byId(r.members, "lan").owed, 60000);
  assert.equal(byId(r.members, "hung").advanced, 60000, "Hùng paid the session drink");
  assert.equal(byId(r.members, "minh").advanced, 120000, "host paid the court");
  assert.equal(byId(r.members, "lan").advanced, 0, "month-wide purchase is not part of this session");
  for (const d of r.days) assert.equal(d.members.reduce((s, l) => s + l.balance, 0), 0);
});
