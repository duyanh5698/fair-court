import "server-only";

import { and, asc, desc, eq, sql } from "drizzle-orm";

import { getDb, schema } from "@/db";
import { computeMonth, type LedgerInput, type MonthResult } from "@/lib/ledger";

export type GroupRow = typeof schema.groups.$inferSelect;
export type MemberRow = typeof schema.members.$inferSelect;
export type MonthRow = typeof schema.months.$inferSelect;
export type SessionRow = typeof schema.sessions.$inferSelect;
export type ExpenseRow = typeof schema.expenses.$inferSelect;
export type PaymentRow = typeof schema.feePayments.$inferSelect;
export type TransferRow = typeof schema.transfers.$inferSelect;

export type SessionView = SessionRow & { attendeeIds: string[] };

export type QrMeta = { memberId: string; kind: "host" | "payer"; version: number; hasImage: boolean };

export type MonthContext = {
  group: GroupRow;
  month: MonthRow;
  members: MemberRow[];
  memberById: Map<string, MemberRow>;
  sessions: SessionView[];
  expenses: ExpenseRow[];
  /** All fee payments of the month (any status) */
  payments: PaymentRow[];
  transfers: TransferRow[];
  qr: QrMeta[];
  ledgerInput: LedgerInput;
  ledger: MonthResult;
};

export async function findGroupBySlug(slug: string): Promise<GroupRow | null> {
  const db = await getDb();
  const [row] = await db.select().from(schema.groups).where(eq(schema.groups.slug, slug)).limit(1);
  return row ?? null;
}

export async function listGroups(): Promise<GroupRow[]> {
  const db = await getDb();
  return db.select().from(schema.groups).orderBy(asc(schema.groups.name));
}

export async function listMembers(groupId: string): Promise<MemberRow[]> {
  const db = await getDb();
  return db
    .select()
    .from(schema.members)
    .where(eq(schema.members.groupId, groupId))
    .orderBy(asc(schema.members.name));
}

export async function listMonths(groupId: string): Promise<MonthRow[]> {
  const db = await getDb();
  return db
    .select()
    .from(schema.months)
    .where(eq(schema.months.groupId, groupId))
    // Newest month first
    .orderBy(desc(schema.months.year), desc(schema.months.month));
}

export async function findMonth(groupId: string, year: number, month: number): Promise<MonthRow | null> {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(schema.months)
    .where(and(eq(schema.months.groupId, groupId), eq(schema.months.year, year), eq(schema.months.month, month)))
    .limit(1);
  return row ?? null;
}

export async function findMonthById(id: string): Promise<MonthRow | null> {
  const db = await getDb();
  const [row] = await db.select().from(schema.months).where(eq(schema.months.id, id)).limit(1);
  return row ?? null;
}

export async function findSession(id: string): Promise<SessionRow | null> {
  const db = await getDb();
  const [row] = await db.select().from(schema.sessions).where(eq(schema.sessions.id, id)).limit(1);
  return row ?? null;
}

/** Everything needed to show and settle one month: one place that turns rows into ledger input. */
export async function loadMonth(group: GroupRow, month: MonthRow): Promise<MonthContext> {
  const db = await getDb();
  const members = await listMembers(group.id);
  const memberById = new Map(members.map((m) => [m.id, m]));
  const sessionRows = await db
    .select()
    .from(schema.sessions)
    .where(eq(schema.sessions.monthId, month.id))
    .orderBy(asc(schema.sessions.playDate), asc(schema.sessions.timeLabel), asc(schema.sessions.createdAt));
  const sessionIds = sessionRows.map((s) => s.id);
  const attendanceRows = sessionIds.length
    ? await db.select().from(schema.attendances).where(sql`${schema.attendances.sessionId} in ${sessionIds}`)
    : [];
  const attendeesBySession = new Map<string, string[]>();
  for (const a of attendanceRows) {
    const list = attendeesBySession.get(a.sessionId) ?? [];
    list.push(a.memberId);
    attendeesBySession.set(a.sessionId, list);
  }
  const sessions: SessionView[] = sessionRows.map((s) => ({ ...s, attendeeIds: attendeesBySession.get(s.id) ?? [] }));

  const expenses = await db
    .select()
    .from(schema.expenses)
    .where(eq(schema.expenses.monthId, month.id))
    .orderBy(asc(schema.expenses.purchasedOn), asc(schema.expenses.createdAt));
  const payments = await db.select().from(schema.feePayments).where(eq(schema.feePayments.monthId, month.id));
  const transfers = await db
    .select()
    .from(schema.transfers)
    .where(eq(schema.transfers.monthId, month.id))
    .orderBy(asc(schema.transfers.createdAt));

  const qrRows = await db
    .select({
      memberId: schema.memberQrCodes.memberId,
      kind: schema.memberQrCodes.kind,
      version: schema.memberQrCodes.version,
      hasImage: sql<boolean>`${schema.memberQrCodes.image} is not null`,
    })
    .from(schema.memberQrCodes)
    .innerJoin(schema.members, eq(schema.members.id, schema.memberQrCodes.memberId))
    .where(eq(schema.members.groupId, group.id));
  const qr = qrRows.map((r) => ({ ...r, kind: r.kind as "host" | "payer" }));

  const ledgerInput: LedgerInput = {
    // "equal" and "gender" are both fixed fees; only "actual" changes how the ledger splits costs
    feeMode: month.feeMode === "actual" ? "actual" : "fixed",
    shortfallMode: month.shortfallMode as LedgerInput["shortfallMode"],
    maleFee: month.maleFee,
    femaleFee: month.femaleFee,
    // The month's "rounding host" (takes the leftover cents) is the host who hosts most sessions
    monthHostId: month.hostMemberId ?? mostFrequentHost(sessions),
    members: members.map((m) => ({ id: m.id, gender: m.gender as "nam" | "nu" })),
    sessions: sessions.map((s) => ({
      id: s.id,
      courtFee: s.courtFee,
      hostId: s.hostMemberId,
      status: s.status as LedgerInput["sessions"][number]["status"],
      attendeeIds: s.attendeeIds,
      maleFee: s.maleFee,
      femaleFee: s.femaleFee,
      mode: s.splitMode as "equal" | "gender" | "total",
    })),
    expenses: expenses.map((e) => ({ id: e.id, amount: e.amount, payerId: e.payerMemberId, sessionId: e.sessionId })),
    payments: payments
      .filter((p) => p.status === "confirmed")
      .map((p) => ({ memberId: p.memberId, sessionId: p.sessionId, amount: p.amount })),
  };

  return {
    group,
    month,
    members,
    memberById,
    sessions,
    expenses,
    payments,
    transfers,
    qr,
    ledgerInput,
    ledger: computeMonth(ledgerInput),
  };
}

export async function loadMonthBySlugAndYm(slug: string, year: number, month: number) {
  const group = await findGroupBySlug(slug);
  if (!group) return null;
  const monthRow = await findMonth(group.id, year, month);
  if (!monthRow) return null;
  return loadMonth(group, monthRow);
}

export async function loadMonthForSession(sessionId: string) {
  const session = await findSession(sessionId);
  if (!session) return null;
  const monthRow = await findMonthById(session.monthId);
  if (!monthRow) return null;
  const [group] = await (await getDb())
    .select()
    .from(schema.groups)
    .where(eq(schema.groups.id, monthRow.groupId))
    .limit(1);
  if (!group) return null;
  return loadMonth(group, monthRow);
}

export type GroupQrScope = {
  months: { id: string; hostMemberId: string | null }[];
  sessions: { id: string; monthId: string; hostMemberId: string | null; attendeeIds: string[] }[];
  expenses: { monthId: string; sessionId: string | null; payerMemberId: string | null }[];
  qr: QrMeta[];
};

/** Group-wide data needed to decide who may see a QR (across months). */
export async function loadGroupQrScope(groupId: string): Promise<GroupQrScope> {
  const db = await getDb();
  const months = await db
    .select({ id: schema.months.id, hostMemberId: schema.months.hostMemberId })
    .from(schema.months)
    .where(eq(schema.months.groupId, groupId));
  const monthIds = months.map((m) => m.id);
  const sessionRows = monthIds.length
    ? await db.select().from(schema.sessions).where(sql`${schema.sessions.monthId} in ${monthIds}`)
    : [];
  const sessionIds = sessionRows.map((s) => s.id);
  const attendanceRows = sessionIds.length
    ? await db.select().from(schema.attendances).where(sql`${schema.attendances.sessionId} in ${sessionIds}`)
    : [];
  const attendeesBySession = new Map<string, string[]>();
  for (const a of attendanceRows) {
    const list = attendeesBySession.get(a.sessionId) ?? [];
    list.push(a.memberId);
    attendeesBySession.set(a.sessionId, list);
  }
  const expenseRows = monthIds.length
    ? await db.select().from(schema.expenses).where(sql`${schema.expenses.monthId} in ${monthIds}`)
    : [];
  const qrRows = await db
    .select({
      memberId: schema.memberQrCodes.memberId,
      kind: schema.memberQrCodes.kind,
      version: schema.memberQrCodes.version,
      hasImage: sql<boolean>`${schema.memberQrCodes.image} is not null`,
    })
    .from(schema.memberQrCodes)
    .innerJoin(schema.members, eq(schema.members.id, schema.memberQrCodes.memberId))
    .where(eq(schema.members.groupId, groupId));
  return {
    months,
    sessions: sessionRows.map((s) => ({
      id: s.id,
      monthId: s.monthId,
      hostMemberId: s.hostMemberId,
      attendeeIds: attendeesBySession.get(s.id) ?? [],
    })),
    expenses: expenseRows.map((e) => ({ monthId: e.monthId, sessionId: e.sessionId, payerMemberId: e.payerMemberId })),
    qr: qrRows.map((r) => ({ ...r, kind: r.kind as "host" | "payer" })),
  };
}

export type GroupSummary = {
  group: GroupRow;
  memberCount: number;
  monthCount: number;
  openMonths: number;
  /** Total cost over every month of the group (shown on the home cards) */
  totalCost: number;
  totalFee: number;
  /** Most recent month, for the "đang mở" line on the card */
  latest: { year: number; month: number; status: string } | null;
};

/** Per-group totals for the home page. Small app: one pass per month is fine. */
export async function summarizeGroups(groups: GroupRow[]): Promise<Map<string, GroupSummary>> {
  const result = new Map<string, GroupSummary>();
  for (const group of groups) {
    const members = await listMembers(group.id);
    const months = await listMonths(group.id);
    let totalCost = 0;
    let totalFee = 0;
    let openMonths = 0;
    for (const m of months) {
      const ctx = await loadMonth(group, m);
      totalCost += ctx.ledger.totals.totalCost;
      totalFee += ctx.ledger.totals.totalFee;
      if (m.status === "open") openMonths++;
    }
    const last = months[0];
    result.set(group.id, {
      group,
      memberCount: members.filter((m) => m.active).length,
      monthCount: months.length,
      openMonths,
      totalCost,
      totalFee,
      latest: last ? { year: last.year, month: last.month, status: last.status } : null,
    });
  }
  return result;
}

/** Host with the most sessions in the month; null when no session has a host. */
export function mostFrequentHost(sessions: { hostMemberId: string | null }[]): string | null {
  const counts = new Map<string, number>();
  for (const s of sessions) if (s.hostMemberId) counts.set(s.hostMemberId, (counts.get(s.hostMemberId) ?? 0) + 1);
  let best: string | null = null;
  let bestCount = 0;
  for (const [id, n] of counts) {
    if (n > bestCount) {
      best = id;
      bestCount = n;
    }
  }
  return best;
}
