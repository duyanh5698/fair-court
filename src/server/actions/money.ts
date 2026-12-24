"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";

import { getDb, schema } from "@/db";
import { canWriteMonth } from "@/server/access";
import { requireMonthWrite } from "@/server/guard";
import { logActivity } from "@/server/log";
import { flash } from "@/server/flash";
import type { ActionState } from "@/lib/action-state";
import { dayLabel, todayInVietnam } from "@/lib/dates";
import { MAX_AMOUNT, formInt, formMoney, formStr, isIsoDate, readSplit, ymLabel } from "@/lib/form";
import { readPlayTime, splitPlayTime } from "@/lib/play-time";
import { paymentState, sessionMoney } from "@/lib/session-money";
import { sessionStamp } from "@/lib/session-stamp";

const SESSION_STATUSES = ["planned", "played", "cancelled"] as const;
const EXPENSE_CATEGORIES = ["cau", "san", "nuoc", "doan", "khac"] as const;

type Ctx = Awaited<ReturnType<typeof requireMonthWrite>>["ctx"];
type Viewer = Awaited<ReturnType<typeof requireMonthWrite>>["viewer"];

/**
 * Every money or schedule change goes through here: the caller must be a host (or admin),
 * and the month must still be open. Returns a readable error instead of throwing.
 */
async function hostMonth(slug: string, ym: string): Promise<{ ok: true; ctx: Ctx; viewer: Viewer } | { ok: false; error: string }> {
  try {
    const { ctx, viewer } = await requireMonthWrite(slug, ym);
    if (ctx.month.status !== "open") return { ok: false, error: "Tháng đã khoá. Host có thể mở lại ở Quản lý nhóm." };
    if (!canWriteMonth(viewer, ctx.month.status)) return { ok: false, error: "Chỉ host mới làm được việc này." };
    return { ok: true, ctx, viewer };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Không thực hiện được." };
  }
}

const actorName = (viewer: Viewer) => (viewer.admin ? "Admin" : "Host");

// ---------- Sessions ----------

export async function createSession(slug: string, ym: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const access = await hostMonth(slug, ym);
  if (!access.ok) return { error: access.error };
  const { ctx, viewer } = access;
  const playDate = formStr(formData, "playDate");
  if (!isIsoDate(playDate)) return { fieldErrors: { playDate: "Chọn ngày chơi." } };
  const d = new Date(`${playDate}T00:00:00Z`);
  if (d.getUTCFullYear() !== ctx.month.year || d.getUTCMonth() + 1 !== ctx.month.month) {
    return { fieldErrors: { playDate: `Ngày phải thuộc tháng ${ctx.month.month}/${ctx.month.year}.` } };
  }
  const time = readPlayTime(formStr(formData, "startTime"), formStr(formData, "endTime"), true);
  if (!time.ok) return { fieldErrors: { [time.field]: time.error } };
  const courtName = formStr(formData, "courtName") || null;
  // Blank means the month's price; anything else must be a readable amount
  const courtFee = formStr(formData, "courtFee") ? formMoney(formData, "courtFee") : ctx.month.courtFeeDefault;
  if (courtFee === null || courtFee < 0) return { fieldErrors: { courtFee: "Nhập giá sân hợp lệ, ví dụ 120k. Để trống để dùng giá của tháng." } };
  const split = readSplit(formData);
  if (!split.ok) return { fieldErrors: split.fieldErrors };
  const hostRaw = formStr(formData, "hostMemberId");
  const hostMemberId = hostRaw || ctx.month.hostMemberId || null;
  const joining = ctx.members.filter((m) => m.active && formData.get(`m_${m.id}`) === "1").map((m) => m.id);
  const db = await getDb();
  // Locking the month row makes two tabs adding the same session take turns, so the second one sees the first
  const added = await db.transaction(async (tx) => {
    await tx.select({ id: schema.months.id }).from(schema.months).where(eq(schema.months.id, ctx.month.id)).for("update");
    const sameDay = await tx
      .select({ courtName: schema.sessions.courtName, timeLabel: schema.sessions.timeLabel, status: schema.sessions.status })
      .from(schema.sessions)
      .where(and(eq(schema.sessions.monthId, ctx.month.id), eq(schema.sessions.playDate, playDate)));
    // The same court can be played twice in a day, at another time
    if (sameDay.some((s) => (s.courtName ?? "") === (courtName ?? "") && s.status !== "cancelled" && (!s.timeLabel || s.timeLabel === time.label))) return false;
    const [session] = await tx.insert(schema.sessions).values({
      monthId: ctx.month.id,
      playDate,
      timeLabel: time.label,
      courtName,
      courtFee,
      hostMemberId,
      status: "planned",
      splitMode: split.mode,
      maleFee: split.maleFee,
      femaleFee: split.femaleFee,
    }).returning({ id: schema.sessions.id });
    if (joining.length) await tx.insert(schema.attendances).values(joining.map((memberId) => ({ sessionId: session.id, memberId })));
    return true;
  });
  if (!added) return { error: "Đã có buổi cùng ngày, giờ và sân. Đổi giờ, tên sân hoặc chọn ngày khác." };
  await logActivity(ctx.group.id, actorName(viewer), "session.create", joining.length ? `${playDate}: ${joining.length} người` : playDate);
  return { success: joining.length ? `Đã thêm buổi chơi với ${joining.length} người.` : "Đã thêm buổi chơi." };
}

export async function updateSession(slug: string, sessionId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const access = await hostMonth(slug, formStr(formData, "ym"));
  if (!access.ok) return { error: access.error };
  const { ctx, viewer } = access;
  const session = ctx.sessions.find((s) => s.id === sessionId);
  if (!session) return { error: "Không tìm thấy buổi." };
  // Sessions from before times were recorded may stay without one
  const time = readPlayTime(formStr(formData, "startTime"), formStr(formData, "endTime"), false);
  if (!time.ok) return { fieldErrors: { [time.field]: time.error } };
  const courtFee = formMoney(formData, "courtFee");
  if (courtFee === null || courtFee < 0) return { fieldErrors: { courtFee: "Nhập giá sân hợp lệ." } };
  const split = readSplit(formData);
  if (!split.ok) return { fieldErrors: split.fieldErrors };
  const statusRaw = formStr(formData, "status");
  if (!(SESSION_STATUSES as readonly string[]).includes(statusRaw)) return { error: "Trạng thái không hợp lệ." };
  const hostMemberId = formStr(formData, "hostMemberId") || null;
  if (hostMemberId && !ctx.members.some((m) => m.id === hostMemberId)) return { error: "Host không thuộc nhóm." };
  // The marks say who settled with this host; they mean nothing for another one
  if (session.hostMemberId && hostMemberId !== session.hostMemberId && sessionMoney(ctx, session).transfers.some((t) => t.paid !== 0)) {
    return { fieldErrors: { hostMemberId: "Đã đánh dấu chuyển tiền với host này. Bỏ các đánh dấu đó trước khi đổi host." } };
  }
  if (statusRaw === "cancelled" && ctx.expenses.some((e) => e.sessionId === sessionId)) {
    return { error: "Buổi đã có khoản chi gắn với nó. Xoá các khoản đó trước khi huỷ buổi." };
  }
  const db = await getDb();
  // Someone else saved this session after the form was opened: say so once instead of overwriting it silently
  const seen = formStr(formData, "seen");
  if (seen && seen !== sessionStamp(session)) {
    refresh();
    return { error: "Host khác vừa sửa buổi này. Bấm lưu lần nữa để ghi theo form này, hoặc đóng và mở lại để xem bản mới." };
  }
  await db
    .update(schema.sessions)
    .set({
      courtFee,
      splitMode: split.mode,
      maleFee: split.maleFee,
      femaleFee: split.femaleFee,
      status: statusRaw as (typeof SESSION_STATUSES)[number],
      hostMemberId,
      courtName: formStr(formData, "courtName") || null,
      // An old label the fields cannot show stays until a time is chosen: an empty field did not clear it
      timeLabel: time.label ?? (splitPlayTime(session.timeLabel).start ? null : session.timeLabel),
    })
    .where(eq(schema.sessions.id, sessionId));
  await logActivity(ctx.group.id, actorName(viewer), "session.update", session.playDate);
  return { success: "Đã lưu buổi chơi." };
}

export async function deleteSession(slug: string, sessionId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const access = await hostMonth(slug, formStr(formData, "ym"));
  if (!access.ok) return { error: access.error };
  const { ctx, viewer } = access;
  const session = ctx.sessions.find((s) => s.id === sessionId);
  if (!session) return { error: "Không tìm thấy buổi." };
  if (ctx.expenses.some((e) => e.sessionId === sessionId)) return { error: "Xoá các khoản chi của buổi trước." };
  if (ctx.payments.some((p) => p.sessionId === sessionId)) return { error: "Buổi đã đánh dấu chuyển tiền. Bỏ các đánh dấu đó trước, hoặc đổi trạng thái thành Đã huỷ." };
  const db = await getDb();
  await db.delete(schema.sessions).where(eq(schema.sessions.id, sessionId));
  await logActivity(ctx.group.id, actorName(viewer), "session.delete", session.playDate);
  // The session's own page is gone now: go back to the list
  await flash("Đã xoá buổi.");
  redirect(`/g/${slug}/m/${ymLabel(ctx.month.year, ctx.month.month)}/sessions`);
}

// ---------- Attendance ----------

async function applyAttendance(sessionId: string, memberIds: string[], before: string[]) {
  const db = await getDb();
  // All or nothing, one save at a time per session: two hosts saving together cannot leave a half-written list
  return db.transaction(async (tx) => {
    await tx.select({ id: schema.sessions.id }).from(schema.sessions).where(eq(schema.sessions.id, sessionId)).for("update");
    // Apply only what this host changed, on top of what is saved now: another host's ticks stay
    const saved = await tx.select().from(schema.attendances).where(eq(schema.attendances.sessionId, sessionId));
    const next = new Set(saved.map((a) => a.memberId));
    for (const id of before) if (!memberIds.includes(id)) next.delete(id);
    for (const id of memberIds) if (!before.includes(id)) next.add(id);
    await tx.delete(schema.attendances).where(eq(schema.attendances.sessionId, sessionId));
    if (next.size) await tx.insert(schema.attendances).values([...next].map((memberId) => ({ sessionId, memberId })));
    return next.size;
  });
}

/** One session from checkboxes named m_<memberId>. */
export async function saveAttendance(slug: string, sessionId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const access = await hostMonth(slug, formStr(formData, "ym"));
  if (!access.ok) return { error: access.error };
  const { ctx, viewer } = access;
  const session = ctx.sessions.find((s) => s.id === sessionId);
  if (!session) return { error: "Không tìm thấy buổi." };
  const chosen = ctx.members.filter((m) => formData.get(`m_${m.id}`) === "1").map((m) => m.id);
  // A page opened before this field existed sends none: compare with what is saved now
  const before = formData.has("before") ? formStr(formData, "before").split(",") : session.attendeeIds;
  const count = await applyAttendance(sessionId, chosen, before);
  await logActivity(ctx.group.id, actorName(viewer), "attendance.save", `${session.playDate}: ${count} người`);
  return { success: `Đã điểm danh ${count} người.` };
}

// ---------- Transfers with the host ----------

/** The host asks people to pay by a day (`paymentDue`), or takes the request back (empty). */
export async function setPaymentDue(slug: string, sessionId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const access = await hostMonth(slug, formStr(formData, "ym"));
  if (!access.ok) return { error: access.error };
  const { ctx, viewer } = access;
  const session = ctx.sessions.find((s) => s.id === sessionId);
  if (!session) return { error: "Không tìm thấy buổi." };
  const due = formStr(formData, "paymentDue") || null;
  if (due) {
    const today = todayInVietnam();
    if (!isIsoDate(due)) return { fieldErrors: { paymentDue: "Chọn hạn thanh toán." } };
    if (due < today) return { fieldErrors: { paymentDue: "Hạn phải từ hôm nay trở đi." } };
    if (!session.hostMemberId) return { error: "Buổi chưa có host nên chưa biết chuyển tiền cho ai." };
    if (!paymentState(due, sessionMoney(ctx, session).transfers, today).waiting) return { error: "Buổi này không còn ai phải chuyển tiền cho host." };
  }
  const db = await getDb();
  await db.update(schema.sessions).set({ paymentDue: due }).where(eq(schema.sessions.id, sessionId));
  await logActivity(ctx.group.id, actorName(viewer), due ? "payment.request" : "payment.cancel", due ? `buổi ${session.playDate}, hạn ${due}` : `buổi ${session.playDate}`);
  return { success: due ? `Đã báo cần thanh toán, hạn ${dayLabel(due)}.` : "Đã bỏ yêu cầu thanh toán." };
}

/** The host marks that a person settled with them for this session (`done` = "1"), or takes the mark back. */
export async function markTransfer(slug: string, sessionId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const access = await hostMonth(slug, formStr(formData, "ym"));
  if (!access.ok) return { error: access.error };
  const { ctx, viewer } = access;
  // Whatever happens, show the page as it is saved now
  refresh();
  const session = ctx.sessions.find((s) => s.id === sessionId);
  if (!session) return { error: "Không tìm thấy buổi." };
  if (!session.hostMemberId) return { error: "Buổi chưa có host." };
  const member = ctx.memberById.get(formStr(formData, "memberId"));
  if (!member) return { error: "Không tìm thấy thành viên." };
  const done = formStr(formData, "done") === "1";
  const { need, paid } = sessionMoney(ctx, session).transfers.find((t) => t.memberId === member.id) ?? { need: 0, paid: 0 };
  const target = done ? need : 0;
  // Another host was faster
  if (paid === target) return undefined;
  // Mark only the amount this host was looking at
  if (formStr(formData, "seen") !== `${need},${paid}`) return { error: `Số tiền của ${member.name} vừa thay đổi. Xem lại rồi đánh dấu.` };

  const db = await getDb();
  if (target === 0) {
    await db.delete(schema.feePayments).where(and(eq(schema.feePayments.sessionId, sessionId), eq(schema.feePayments.memberId, member.id)));
  } else {
    const values = { amount: target, status: "confirmed", confirmedByMemberId: session.hostMemberId };
    await db
      .insert(schema.feePayments)
      .values({ monthId: ctx.month.id, sessionId, memberId: member.id, ...values })
      .onConflictDoUpdate({ target: [schema.feePayments.sessionId, schema.feePayments.memberId], set: values });
  }
  // Taking a mark back names the transfer that was marked; a mark names what was still open
  const moved = done ? need - paid : paid;
  const host = ctx.memberById.get(session.hostMemberId)?.name ?? "Host";
  const [from, to] = moved > 0 ? [member.name, host] : [host, member.name];
  await logActivity(ctx.group.id, actorName(viewer), done ? "transfer.mark" : "transfer.unmark", `${from} → ${to} · ${session.playDate} · ${Math.abs(moved)}`);
  return undefined;
}

// ---------- Expenses ----------

export async function saveExpense(slug: string, ym: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const access = await hostMonth(slug, ym);
  if (!access.ok) return { error: access.error };
  const { ctx, viewer } = access;
  const editingId = formStr(formData, "id");
  const existing = editingId ? ctx.expenses.find((e) => e.id === editingId) : undefined;
  if (editingId && !existing) return { error: "Không tìm thấy khoản chi." };

  const purchasedOn = formStr(formData, "purchasedOn");
  const title = formStr(formData, "title");
  const category = formStr(formData, "category");
  const quantity = formStr(formData, "quantity") ? formInt(formData, "quantity") : 1;
  const unitPrice = formMoney(formData, "unitPrice");
  const payer = formStr(formData, "payerMemberId");
  const sessionId = formStr(formData, "sessionId") || null;
  const fieldErrors: Record<string, string> = {};
  if (!isIsoDate(purchasedOn)) fieldErrors.purchasedOn = "Chọn ngày mua.";
  if (title.length < 2) fieldErrors.title = "Nhập tên khoản chi.";
  if (!(EXPENSE_CATEGORIES as readonly string[]).includes(category)) fieldErrors.category = "Chọn loại chi.";
  if (quantity === null || quantity < 1 || quantity > MAX_AMOUNT) fieldErrors.quantity = "Nhập số nguyên từ 1 trở lên.";
  if (unitPrice === null || unitPrice < 0) fieldErrors.unitPrice = "Nhập đơn giá hợp lệ.";
  else if (quantity && quantity * unitPrice > MAX_AMOUNT) fieldErrors.unitPrice = "Tổng tiền quá lớn.";
  if (!payer || !ctx.members.some((m) => m.id === payer)) fieldErrors.payerMemberId = "Chọn người đã ứng tiền.";
  if (!sessionId) fieldErrors.sessionId = "Chọn buổi mà khoản chi này thuộc về.";
  else if (!ctx.sessions.some((s) => s.id === sessionId)) fieldErrors.sessionId = "Buổi không thuộc tháng này.";
  if (Object.keys(fieldErrors).length) return { fieldErrors };
  if (sessionId && ctx.sessions.find((s) => s.id === sessionId)?.status === "cancelled") {
    return { fieldErrors: { sessionId: "Buổi đã huỷ, không ghi chi vào buổi này." } };
  }

  const amount = quantity! * unitPrice!;
  const values = { monthId: ctx.month.id, sessionId, purchasedOn, title, category, quantity: quantity!, unitPrice: unitPrice!, amount, payerMemberId: payer };
  const db = await getDb();
  if (existing) await db.update(schema.expenses).set(values).where(eq(schema.expenses.id, existing.id));
  else await db.insert(schema.expenses).values(values);
  await logActivity(ctx.group.id, actorName(viewer), existing ? "expense.update" : "expense.create", `${title} · ${amount}`);
  return { success: existing ? "Đã lưu khoản chi." : "Đã thêm khoản chi." };
}

export async function deleteExpense(slug: string, ym: string, expenseId: string, _: ActionState, formData?: FormData): Promise<ActionState> {
  void formData;
  const access = await hostMonth(slug, ym);
  if (!access.ok) return { error: access.error };
  const { ctx, viewer } = access;
  const existing = ctx.expenses.find((e) => e.id === expenseId);
  if (!existing) return { error: "Không tìm thấy khoản chi." };
  const db = await getDb();
  await db.delete(schema.expenses).where(eq(schema.expenses.id, expenseId));
  await logActivity(ctx.group.id, actorName(viewer), "expense.delete", `${existing.title} · ${existing.amount}`);
  await flash("Đã xoá khoản chi.");
  redirect(existing.sessionId ? `/g/${slug}/s/${existing.sessionId}` : `/g/${slug}/m/${ym}/sessions`);
}
