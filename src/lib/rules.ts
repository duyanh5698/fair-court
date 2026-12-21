/** Pure permission rules (PLANNER §3). No I/O, so they can be unit tested. */

export type RulesViewer = {
  admin: boolean;
  groupPass: boolean;
  hostPass: boolean;
  memberId: string | null;
};

export type RulesMonth = { id?: string; hostMemberId: string | null; status: string };
export type RulesSession = { id: string; hostMemberId: string | null; status?: string; attendeeIds?: string[] };
export type RulesExpense = { monthId?: string; payerMemberId: string | null; sessionId: string | null };
export type RulesScope = {
  months: { id: string; hostMemberId: string | null }[];
  sessions: { id: string; hostMemberId: string | null; attendeeIds: string[] }[];
  expenses: { monthId: string; sessionId: string | null; payerMemberId: string | null }[];
};

/** Host of this session, on this device with the host PIN. */
export function isHostOfSession(viewer: RulesViewer, session: { hostMemberId: string | null }): boolean {
  return viewer.admin || (viewer.hostPass && !!viewer.memberId && session.hostMemberId === viewer.memberId);
}

export function isMonthHost(viewer: RulesViewer, ctx: { month: RulesMonth }): boolean {
  return viewer.admin || (viewer.hostPass && !!viewer.memberId && ctx.month.hostMemberId === viewer.memberId);
}

/** Editing sessions (attendance, court fee, status): the session's host, or admin. */
export function canManageSession(viewer: RulesViewer, session: { hostMemberId: string | null }, monthStatus: string): boolean {
  return monthStatus === "open" && isHostOfSession(viewer, session);
}

/** Expenses: payer, session host, or month host (for month-wide expenses). Admin always. */
export function canEditExpense(
  viewer: RulesViewer,
  expense: RulesExpense,
  ctx: { month: RulesMonth; sessions: RulesSession[] },
): boolean {
  if (viewer.admin) return true;
  if (ctx.month.status !== "open") return false;
  if (viewer.memberId && expense.payerMemberId === viewer.memberId) return true;
  if (!viewer.hostPass) return false;
  if (expense.sessionId) {
    const session = ctx.sessions.find((s) => s.id === expense.sessionId);
    return !!session && !!viewer.memberId && session.hostMemberId === viewer.memberId;
  }
  return !!viewer.memberId && ctx.month.hostMemberId === viewer.memberId;
}

/** Attendance of a session is seen by the session's attendees; the host sees all. */
export function canSeeQr(
  viewer: RulesViewer,
  qr: { memberId: string; kind: "host" | "payer" },
  ctx: { sessions: RulesSession[]; expenses: RulesExpense[]; month: RulesMonth },
): boolean {
  if (viewer.admin) return true;
  if (viewer.memberId && qr.memberId === viewer.memberId) return true;
  if (!viewer.memberId) return false;
  if (qr.kind === "host") {
    // Payers pay the session host: anyone who attended that session may scan
    return ctx.sessions.some((s) => s.hostMemberId === qr.memberId && (s.attendeeIds ?? []).includes(viewer.memberId!));
  }
  // Payer QR: only the host who must refund that expense (host of its session, or the month host for month-wide)
  if (!viewer.hostPass) return false;
  return ctx.expenses.some((e) => {
    if (e.payerMemberId !== qr.memberId) return false;
    if (e.sessionId) return ctx.sessions.some((s) => s.id === e.sessionId && s.hostMemberId === viewer.memberId);
    return ctx.month.hostMemberId === viewer.memberId;
  });
}

/**
 * Same QR rules across the whole group (used by the QR image route and by pages that list
 * several months). Host QR: visible to attendees of a session that member hosts.
 * Payer QR: visible to the host of the session (or month host for month-wide) it refunds.
 */
export function canSeeQrInGroup(
  viewer: RulesViewer,
  qr: { memberId: string; kind: "host" | "payer" },
  scope: RulesScope,
): boolean {
  if (viewer.admin) return true;
  if (!viewer.memberId) return false;
  if (qr.memberId === viewer.memberId) return true;
  if (qr.kind === "host") {
    return scope.sessions.some((s) => s.hostMemberId === qr.memberId && s.attendeeIds.includes(viewer.memberId!));
  }
  if (!viewer.hostPass) return false;
  return scope.expenses.some((e) => {
    if (e.payerMemberId !== qr.memberId) return false;
    if (e.sessionId) {
      return scope.sessions.some((s) => s.id === e.sessionId && s.hostMemberId === viewer.memberId);
    }
    return scope.months.some((m) => m.id === e.monthId && m.hostMemberId === viewer.memberId);
  });
}
