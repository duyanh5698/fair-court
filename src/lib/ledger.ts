import {
  roundDues,
  splitByWeights,
  splitEqually,
  suggestTransfers,
  type MemberBalance,
  type Transfer,
} from "./settlement.ts";

export type Gender = "nam" | "nu";
export type FeeMode = "fixed" | "actual";
export type ShortfallMode = "host" | "split" | "none";
export type SessionStatus = "planned" | "played" | "cancelled";

export type LedgerMember = { id: string; gender: Gender };
export type LedgerSession = {
  id: string;
  /** equal / gender: fixed fees. total: the session's court + its expenses, split equally among attendees. */
  mode?: "equal" | "gender" | "total";
  /** This session's own fees (set when the session is created). Missing → the month's fees are used. */
  maleFee?: number;
  femaleFee?: number;
  courtFee: number;
  hostId: string | null;
  status: SessionStatus;
  attendeeIds: string[];
};
/** sessionId null = month-wide expense (e.g. shuttle purchase), spread over sessions by attendance */
/** payerId null = payer not known yet (e.g. imported from the sheet): cost is still shared, nobody is credited */
export type LedgerExpense = { id: string; amount: number; payerId: string | null; sessionId: string | null };
/** Only confirmed fee payments count toward the fund. */
export type LedgerPayment = { memberId: string; sessionId: string; amount: number };

export type LedgerInput = {
  feeMode: FeeMode;
  shortfallMode: ShortfallMode;
  maleFee: number;
  femaleFee: number;
  /** Month host: receives the leftover of a closed day when the session has no host */
  monthHostId: string | null;
  members: LedgerMember[];
  sessions: LedgerSession[];
  expenses: LedgerExpense[];
  payments: LedgerPayment[];
};

export type DayMemberLine = { memberId: string; owed: number; contributed: number; advanced: number; balance: number };

export type DayResult = {
  sessionId: string;
  attendeeCount: number;
  males: number;
  females: number;
  courtFee: number;
  /** Share of month-wide expenses falling on this day */
  monthShare: number;
  /** Expenses tied to this session */
  sessionExpense: number;
  /** courtFee + monthShare + sessionExpense */
  dayCost: number;
  /** Fixed fee collected from attendees (fixed mode) */
  feeIncome: number;
  /** Fund held by the day's host (plug that makes the day sum to zero) */
  hostId: string | null;
  fundBalance: number;
  members: DayMemberLine[];
};

export type MonthResult = {
  days: DayResult[];
  totals: {
    lessons: number;
    sessionsWithPlayers: number;
    courtCost: number;
    monthExpense: number;
    totalCost: number;
    totalFee: number;
    /** Fee income minus cost (Excel G39) */
    net: number;
    shortfall: number;
    breakEven: { male: number; female: number };
  };
  members: { memberId: string; owed: number; contributed: number; advanced: number; balance: number; due: number }[];
  transfers: Transfer[];
  unallocated: number;
  /** Expenses (and their amounts) whose payer is still unknown */
  unassignedPayer: number;
};

export const CLOSED_SESSION_STATUSES: SessionStatus[] = ["planned", "played"];

/** What one person pays for one session: the session's own fee, else the month's fee. */
export function sessionFee(s: { maleFee?: number; femaleFee?: number }, gender: Gender, input: Pick<LedgerInput, "maleFee" | "femaleFee">): number {
  return gender === "nam" ? (s.maleFee ?? input.maleFee) : (s.femaleFee ?? input.femaleFee);
}

export function feeFor(gender: Gender, input: Pick<LedgerInput, "maleFee" | "femaleFee">): number {
  return gender === "nam" ? input.maleFee : input.femaleFee;
}

/**
 * Splits month-wide amounts over sessions in proportion to attendance (largest remainder,
 * so the parts always add up to the original amount).
 */
function allocateByAttendance(amount: number, sessions: { id: string; n: number }[]): Map<string, number> {
  return splitByWeights(
    amount,
    sessions.map((s) => ({ memberId: s.id, value: s.n })),
  );
}

export function computeMonth(input: LedgerInput): MonthResult {
  const memberGender = new Map(input.members.map((m) => [m.id, m.gender]));
  const active = input.sessions.filter((s) => s.status !== "cancelled" && s.attendeeIds.length > 0);
  const lessons = active.reduce((sum, s) => sum + s.attendeeIds.length, 0);

  const monthExpenses = input.expenses.filter((e) => e.sessionId === null);
  const monthExpenseTotal = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const attendanceWeights = active.map((s) => ({ id: s.id, n: s.attendeeIds.length }));

  // share of every month-wide expense per session (amount, payer)
  const monthShareBySession = new Map<string, { payerId: string | null; amount: number }[]>();
  let unallocated = 0;
  for (const e of monthExpenses) {
    if (lessons === 0) {
      unallocated += e.amount;
      continue;
    }
    const parts = allocateByAttendance(e.amount, attendanceWeights);
    for (const [sessionId, amount] of parts) {
      if (amount === 0) continue;
      const list = monthShareBySession.get(sessionId) ?? [];
      list.push({ payerId: e.payerId, amount });
      monthShareBySession.set(sessionId, list);
    }
  }

  const sessionCost = (s: LedgerSession) => {
    const attached = input.expenses.filter((e) => e.sessionId === s.id);
    const sessionExpense = attached.reduce((sum, e) => sum + e.amount, 0);
    const monthShare = (monthShareBySession.get(s.id) ?? []).reduce((sum, p) => sum + p.amount, 0);
    return { attached, sessionExpense, monthShare, courtFee: s.courtFee };
  };

  const costs = active.map((s) => ({ session: s, ...sessionCost(s) }));
  const courtCost = costs.reduce((sum, c) => sum + c.courtFee, 0);
  const totalCost = costs.reduce((sum, c) => sum + c.courtFee + c.sessionExpense + c.monthShare, 0);
  const sessionExpenseOf = (sid: string) => input.expenses.filter((e) => e.sessionId === sid).reduce((sum, e) => sum + e.amount, 0);
  const isTotal = (s: LedgerSession) => s.mode === "total";
  const totalFee = active.reduce((sum, s) => {
    if (isTotal(s)) return sum + s.courtFee + sessionExpenseOf(s.id);
    return sum + s.attendeeIds.reduce((acc, id) => acc + sessionFee(s, memberGender.get(id) ?? "nu", input), 0);
  }, 0);
  const shortfall = Math.max(0, totalCost - totalFee);
  const shortfallShare = input.feeMode === "fixed" && input.shortfallMode === "split" ? shortfall : 0;
  const shortfallBySession = allocateByAttendance(shortfallShare, attendanceWeights);

  const paymentKey = (memberId: string, sessionId: string) => `${memberId}|${sessionId}`;
  const contributedMap = new Map<string, number>();
  for (const p of input.payments) {
    const key = paymentKey(p.memberId, p.sessionId);
    contributedMap.set(key, (contributedMap.get(key) ?? 0) + p.amount);
  }

  const days: DayResult[] = [];
  const totals = new Map<string, { owed: number; contributed: number; advanced: number; balance: number }>();
  const bump = (id: string, field: "owed" | "contributed" | "advanced", amount: number) => {
    const row = totals.get(id) ?? { owed: 0, contributed: 0, advanced: 0, balance: 0 };
    row[field] += amount;
    totals.set(id, row);
  };

  for (const c of costs) {
    const s = c.session;
    const dayCost = c.courtFee + c.sessionExpense + c.monthShare;
    const advanced = new Map<string, number>();
    const addAdvance = (id: string, amount: number) => advanced.set(id, (advanced.get(id) ?? 0) + amount);
    if (s.hostId && c.courtFee > 0) addAdvance(s.hostId, c.courtFee);
    for (const e of c.attached) if (e.payerId) addAdvance(e.payerId, e.amount);
    // Month-wide expenses are only charged to fixed-fee sessions; a "total" session is paid for by its own items
    if (!isTotal(s)) for (const p of monthShareBySession.get(s.id) ?? []) if (p.payerId) addAdvance(p.payerId, p.amount);

    const attendees = s.attendeeIds;
    const owedBy = new Map<string, number>();
    if (isTotal(s)) {
      for (const [id, v] of splitEqually(c.courtFee + c.sessionExpense, attendees)) owedBy.set(id, v);
    } else if (input.feeMode === "actual") {
      for (const [id, v] of splitEqually(dayCost, attendees)) owedBy.set(id, v);
    } else {
      for (const id of attendees) {
        owedBy.set(id, sessionFee(s, memberGender.get(id) ?? "nu", input));
      }
      const extraTotal = shortfallBySession.get(s.id) ?? 0;
      for (const [id, v] of splitEqually(extraTotal, attendees)) owedBy.set(id, (owedBy.get(id) ?? 0) + v);
    }

    const ids = new Set<string>([...attendees, ...advanced.keys()]);
    const lines: DayMemberLine[] = [];
    for (const id of ids) {
      const owed = owedBy.get(id) ?? 0;
      const contributed = contributedMap.get(paymentKey(id, s.id)) ?? 0;
      const adv = advanced.get(id) ?? 0;
      const balance = contributed + adv - owed;
      lines.push({ memberId: id, owed, contributed, advanced: adv, balance });
      bump(id, "owed", owed);
      bump(id, "contributed", contributed);
      bump(id, "advanced", adv);
    }

    // The day's host keeps the leftover cash of the day, so the day always sums to zero
    const hostId = s.hostId ?? input.monthHostId;
    const fundBalance = -lines.reduce((sum, l) => sum + l.balance, 0);
    if (hostId) {
      const hostLine = lines.find((l) => l.memberId === hostId);
      if (hostLine) hostLine.balance += fundBalance;
      else lines.push({ memberId: hostId, owed: 0, contributed: 0, advanced: 0, balance: fundBalance });
    }
    for (const l of lines) {
      const row = totals.get(l.memberId) ?? { owed: 0, contributed: 0, advanced: 0, balance: 0 };
      row.balance += l.balance;
      totals.set(l.memberId, row);
    }

    days.push({
      sessionId: s.id,
      attendeeCount: attendees.length,
      males: attendees.filter((id) => memberGender.get(id) === "nam").length,
      females: attendees.filter((id) => memberGender.get(id) !== "nam").length,
      courtFee: c.courtFee,
      monthShare: c.monthShare,
      sessionExpense: c.sessionExpense,
      dayCost,
      feeIncome: isTotal(s)
        ? c.courtFee + c.sessionExpense
        : attendees.reduce((sum, id) => sum + sessionFee(s, memberGender.get(id) ?? "nu", input), 0),
      hostId,
      fundBalance,
      members: lines,
    });
  }

  const memberRows = [...totals.entries()].map(([memberId, r]) => ({ memberId, ...r, due: r.balance }));
  const leader = input.monthHostId;
  const balances: MemberBalance[] = memberRows.map((r) => ({
    memberId: r.memberId,
    paid: r.advanced,
    contributed: r.contributed,
    owed: r.owed,
    transferred: 0,
    fundAdjustment: 0,
    balance: r.balance,
    due: r.balance,
  }));
  const dues = roundDues(balances, leader && totals.has(leader) ? leader : null);
  const dueById = new Map(dues.map((d) => [d.memberId, d.due]));
  const members = memberRows.map((r) => ({ ...r, due: dueById.get(r.memberId) ?? r.balance }));
  const transfers = suggestTransfers(dues);

  const male = active.reduce(
    (sum, s) => sum + s.attendeeIds.filter((id) => memberGender.get(id) === "nam").length,
    0,
  );
  const female = lessons - male;
  const weighted = male * input.maleFee + female * input.femaleFee;
  const lambda = weighted > 0 ? totalCost / weighted : 0;

  return {
    days,
    totals: {
      lessons,
      sessionsWithPlayers: active.length,
      courtCost,
      monthExpense: monthExpenseTotal,
      totalCost,
      totalFee,
      net: totalFee - totalCost,
      shortfall,
      breakEven: {
        male: Math.round(lambda * input.maleFee / 100) * 100,
        female: Math.round(lambda * input.femaleFee / 100) * 100,
      },
    },
    members,
    transfers,
    unallocated,
    unassignedPayer: input.expenses.filter((e) => !e.payerId).reduce((sum, e) => sum + e.amount, 0),
  };
}
