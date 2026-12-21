export type SplitMethod = "equal" | "exact" | "shares";

export type LedgerSplit = { memberId: string; value: number };

export type LedgerTransaction = {
  id: string;
  kind: "expense" | "contribution";
  amount: number;
  /** Payer of an expense, or contributor to the fund. Null when paid from the fund. */
  payerId: string | null;
  paidFromFund: boolean;
  splitMethod: SplitMethod;
  splits: LedgerSplit[];
};

export type LedgerTransfer = { fromId: string; toId: string; amount: number };

export type MemberBalance = {
  memberId: string;
  /** Paid directly for expenses */
  paid: number;
  /** Confirmed contributions to the fund */
  contributed: number;
  /** Total share of all expenses */
  owed: number;
  /** Net of recorded transfers: sent − received */
  transferred: number;
  /** Fund cash the leader still holds for the group (negative) or advanced (positive) */
  fundAdjustment: number;
  /** > 0: gets money back · < 0: must pay more */
  balance: number;
  /**
   * What is actually settled: with a leader, rounded to 1.000 đ (the leader takes the odd
   * amounts), so nobody transfers 994.714 đ. Equals `balance` without a leader.
   */
  due: number;
};

export type FundSummary = {
  contributed: number;
  spent: number;
  remaining: number;
};

export type Transfer = LedgerTransfer;

/** Integer shares proportional to weights that always sum to the amount (largest remainder). */
export function splitByWeights(amount: number, weights: LedgerSplit[]): Map<string, number> {
  const result = new Map<string, number>();
  const totalWeight = weights.reduce((sum, w) => sum + w.value, 0);
  if (totalWeight <= 0) return result;

  const raw = weights.map((w) => {
    const exact = (amount * w.value) / totalWeight;
    return { memberId: w.memberId, floor: Math.floor(exact), fraction: exact - Math.floor(exact) };
  });
  let remainder = amount - raw.reduce((sum, r) => sum + r.floor, 0);
  const order = raw
    .map((r, index) => ({ ...r, index }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index);
  for (const r of raw) result.set(r.memberId, r.floor);
  for (const r of order) {
    if (remainder <= 0) break;
    result.set(r.memberId, (result.get(r.memberId) ?? 0) + 1);
    remainder--;
  }
  return result;
}

export function splitEqually(amount: number, memberIds: string[]): Map<string, number> {
  return splitByWeights(
    amount,
    memberIds.map((memberId) => ({ memberId, value: 1 })),
  );
}

/** Each member's share of one expense. */
export function computeShares(transaction: Pick<LedgerTransaction, "amount" | "splitMethod" | "splits">) {
  switch (transaction.splitMethod) {
    case "exact":
      return new Map(transaction.splits.map((s) => [s.memberId, s.value]));
    case "shares":
      return splitByWeights(transaction.amount, transaction.splits);
    default:
      return splitEqually(
        transaction.amount,
        transaction.splits.map((s) => s.memberId),
      );
  }
}

export function computeLedger(
  memberIds: string[],
  transactions: LedgerTransaction[],
  transfers: LedgerTransfer[],
  /** Leader who holds the shared fund; leftover fund cash is owed back by them */
  fundHolderId: string | null,
): { balances: MemberBalance[]; fund: FundSummary } {
  const rows = new Map<string, MemberBalance>(
    memberIds.map((memberId) => [
      memberId,
      { memberId, paid: 0, contributed: 0, owed: 0, transferred: 0, fundAdjustment: 0, balance: 0, due: 0 },
    ]),
  );
  const fund: FundSummary = { contributed: 0, spent: 0, remaining: 0 };

  for (const t of transactions) {
    if (t.kind === "contribution") {
      fund.contributed += t.amount;
      const row = t.payerId ? rows.get(t.payerId) : undefined;
      if (row) row.contributed += t.amount;
      continue;
    }

    if (t.paidFromFund) {
      fund.spent += t.amount;
    } else if (t.payerId) {
      const row = rows.get(t.payerId);
      if (row) row.paid += t.amount;
    }
    for (const [memberId, share] of computeShares(t)) {
      const row = rows.get(memberId);
      if (row) row.owed += share;
    }
  }

  for (const transfer of transfers) {
    const from = rows.get(transfer.fromId);
    const to = rows.get(transfer.toId);
    if (from) from.transferred += transfer.amount;
    if (to) to.transferred -= transfer.amount;
  }

  fund.remaining = fund.contributed - fund.spent;
  const holder = fundHolderId ? rows.get(fundHolderId) : undefined;
  if (holder) holder.fundAdjustment = -fund.remaining;

  for (const row of rows.values()) {
    row.balance = row.paid + row.contributed - row.owed + row.transferred + row.fundAdjustment;
    row.due = row.balance;
  }
  return { balances: [...rows.values()], fund };
}

/** Nearest 1.000 đ, the smallest amount worth a bank transfer. */
export function roundToThousand(amount: number): number {
  return Math.round(amount / 1000) * 1000 || 0;
}

/**
 * Sets each member's `due` when everyone settles with the leader: members round to 1.000 đ
 * and the leader takes the difference, so the dues still add up to zero.
 */
export function roundDues(balances: MemberBalance[], leaderId: string | null): MemberBalance[] {
  if (!leaderId || !balances.some((b) => b.memberId === leaderId)) return balances.map((b) => ({ ...b, due: b.balance }));
  const rounded = balances.map((b) => ({ ...b, due: b.memberId === leaderId ? 0 : roundToThousand(b.balance) }));
  const leader = rounded.find((b) => b.memberId === leaderId)!;
  leader.due = -rounded.reduce((sum, b) => sum + b.due, 0);
  return rounded;
}

/** Greedy matching of largest debtor to largest creditor: at most n − 1 transfers. */
export function suggestTransfers(balances: MemberBalance[]): Transfer[] {
  const creditors = balances
    .filter((b) => b.due > 0)
    .map((b) => ({ id: b.memberId, amount: b.due }))
    .sort((a, b) => b.amount - a.amount);
  const debtors = balances
    .filter((b) => b.due < 0)
    .map((b) => ({ id: b.memberId, amount: -b.due }))
    .sort((a, b) => b.amount - a.amount);

  const transfers: Transfer[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].amount, creditors[j].amount);
    transfers.push({ fromId: debtors[i].id, toId: creditors[j].id, amount });
    debtors[i].amount -= amount;
    creditors[j].amount -= amount;
    if (debtors[i].amount === 0) i++;
    if (creditors[j].amount === 0) j++;
  }
  return transfers;
}

/**
 * Everyone settles with the trip leader: members who owe pay the leader, and the
 * leader pays back members who are owed. The leader ends at zero because all
 * balances sum to zero. Collections are listed before refunds.
 */
export function settleViaLeader(balances: MemberBalance[], leaderId: string): Transfer[] {
  const collect: Transfer[] = [];
  const refund: Transfer[] = [];
  for (const b of balances) {
    if (b.memberId === leaderId || b.due === 0) continue;
    if (b.due < 0) collect.push({ fromId: b.memberId, toId: leaderId, amount: -b.due });
    else refund.push({ fromId: leaderId, toId: b.memberId, amount: b.due });
  }
  return [...collect, ...refund];
}
