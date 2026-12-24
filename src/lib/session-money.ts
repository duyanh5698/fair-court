import type { DayResult } from "./ledger.ts";

type Session = { id: string; hostMemberId: string | null; courtFee: number; attendeeIds: string[] };
type Month = {
  expenses: { sessionId: string | null; payerMemberId: string | null; amount: number }[];
  payments: { sessionId: string; memberId: string; amount: number; status: string }[];
  ledger: { days: DayResult[] };
};

/** Someone's share of the session and what they already paid out for it. */
export type SessionLine = { id: string; owed: number; spent: number };

/**
 * Money between one person and the session's host. Both amounts are positive from the person to the host
 * and negative from the host back to the person. Settled when they are equal.
 */
export type HostTransfer = {
  memberId: string;
  /** What has to change hands in all */
  need: number;
  /** What the host has marked as done */
  paid: number;
};

/** Who owes and spent what for one session, and what that leaves between each person and the host. */
export function sessionMoney(month: Month, session: Session): { lines: SessionLine[]; transfers: HostTransfer[] } {
  const day = month.ledger.days.find((d) => d.sessionId === session.id);
  const owed = new Map(day?.members.map((l) => [l.memberId, l.owed]));
  // The host pays the court; each expense was paid by its payer
  const spent = new Map<string, number>();
  if (session.hostMemberId) spent.set(session.hostMemberId, session.courtFee);
  for (const e of month.expenses) {
    if (e.sessionId === session.id && e.payerMemberId) spent.set(e.payerMemberId, (spent.get(e.payerMemberId) ?? 0) + e.amount);
  }
  const lines = [...new Set([...session.attendeeIds, ...spent.keys()])].map((id) => ({ id, owed: owed.get(id) ?? 0, spent: spent.get(id) ?? 0 }));

  // Cancelled, or nobody ticked yet: nothing is shared, but money already marked still has to go back
  const need = new Map(day ? lines.map((l) => [l.id, l.owed - l.spent]) : []);
  const paid = new Map(month.payments.filter((p) => p.sessionId === session.id && p.status === "confirmed").map((p) => [p.memberId, p.amount]));
  const transfers = [...new Set([...need.keys(), ...paid.keys()])]
    .filter((id) => id !== session.hostMemberId)
    .map((memberId) => ({ memberId, need: need.get(memberId) ?? 0, paid: paid.get(memberId) ?? 0 }))
    .filter((t) => t.need !== 0 || t.paid !== 0);
  return { lines, transfers };
}

export type PaymentState = {
  /** none: nothing to pay yet, the host has not asked; paid: everyone who owed the host has paid, asked or not */
  kind: "none" | "due" | "overdue" | "paid";
  /** People who still have to pay the host, and how much in all */
  waiting: number;
  amount: number;
};

/** Where a session stands for the people who have to pay its host. ISO dates compare as text. */
export function paymentState(due: string | null, transfers: HostTransfer[], today: string): PaymentState {
  const open = transfers.filter((t) => t.need > t.paid);
  const rest = { waiting: open.length, amount: open.reduce((sum, t) => sum + t.need - t.paid, 0) };
  if (open.length === 0) return { kind: (due ? transfers.length > 0 : transfers.some((t) => t.need > 0)) ? "paid" : "none", ...rest };
  if (!due) return { kind: "none", ...rest };
  return { kind: due < today ? "overdue" : "due", ...rest };
}
