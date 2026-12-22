"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { getDb, schema } from "@/db";
import { canWriteMonth } from "@/server/access";
import { requireMonthWrite } from "@/server/guard";
import { logActivity } from "@/server/log";
import { flash } from "@/server/flash";
import type { ActionState } from "@/lib/action-state";
import { formInt, formMoney, formStr, isIsoDate, readSplit, ymLabel } from "@/lib/form";
import { readPlayTime } from "@/lib/play-time";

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
  if (!split.ok) return { error: split.error };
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
  if (!split.ok) return { error: split.error };
  const statusRaw = formStr(formData, "status");
  if (!(SESSION_STATUSES as readonly string[]).includes(statusRaw)) return { error: "Trạng thái không hợp lệ." };
  const hostMemberId = formStr(formData, "hostMemberId") || null;
  if (hostMemberId && !ctx.members.some((m) => m.id === hostMemberId)) return { error: "Host không thuộc nhóm." };
  if (statusRaw === "cancelled" && ctx.expenses.some((e) => e.sessionId === sessionId)) {
    return { error: "Buổi đã có khoản chi gắn với nó. Xoá các khoản đó trước khi huỷ buổi." };
  }
  const db = await getDb();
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
      timeLabel: time.label,
      note: formStr(formData, "note") || null,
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
  if (ctx.payments.some((p) => p.sessionId === sessionId)) return { error: "Buổi đã có khoản phí. Đổi trạng thái thành Đã huỷ thay vì xoá." };
  const db = await getDb();
  await db.delete(schema.sessions).where(eq(schema.sessions.id, sessionId));
  await logActivity(ctx.group.id, actorName(viewer), "session.delete", session.playDate);
  // The session's own page is gone now: go back to the list
  await flash("Đã xoá buổi.");
  redirect(`/g/${slug}/m/${ymLabel(ctx.month.year, ctx.month.month)}/sessions`);
}

// ---------- Attendance ----------

async function applyAttendance(sessionId: string, memberIds: string[]) {
  const db = await getDb();
  // All or nothing, one save at a time per session: two hosts saving together cannot leave a half-written list
  await db.transaction(async (tx) => {
    await tx.select({ id: schema.sessions.id }).from(schema.sessions).where(eq(schema.sessions.id, sessionId)).for("update");
    await tx.delete(schema.attendances).where(eq(schema.attendances.sessionId, sessionId));
    if (memberIds.length) await tx.insert(schema.attendances).values(memberIds.map((memberId) => ({ sessionId, memberId })));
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
  await applyAttendance(sessionId, chosen);
  await logActivity(ctx.group.id, actorName(viewer), "attendance.save", `${session.playDate}: ${chosen.length} người`);
  return { success: `Đã điểm danh ${chosen.length} người.` };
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
  const quantity = formInt(formData, "quantity") ?? 1;
  const unitPrice = formMoney(formData, "unitPrice");
  const payer = formStr(formData, "payerMemberId");
  const sessionId = formStr(formData, "sessionId") || null;
  const fieldErrors: Record<string, string> = {};
  if (!isIsoDate(purchasedOn)) fieldErrors.purchasedOn = "Chọn ngày mua.";
  if (title.length < 2) fieldErrors.title = "Nhập tên khoản chi.";
  if (!(EXPENSE_CATEGORIES as readonly string[]).includes(category)) fieldErrors.category = "Chọn loại chi.";
  if (quantity < 1) fieldErrors.quantity = "Số lượng ít nhất là 1.";
  if (unitPrice === null || unitPrice < 0) fieldErrors.unitPrice = "Nhập đơn giá hợp lệ.";
  if (!payer || !ctx.members.some((m) => m.id === payer)) fieldErrors.payerMemberId = "Chọn người đã ứng tiền.";
  if (!sessionId) fieldErrors.sessionId = "Chọn buổi mà khoản chi này thuộc về.";
  else if (!ctx.sessions.some((s) => s.id === sessionId)) fieldErrors.sessionId = "Buổi không thuộc tháng này.";
  if (Object.keys(fieldErrors).length) return { fieldErrors };
  if (sessionId && ctx.sessions.find((s) => s.id === sessionId)?.status === "cancelled") {
    return { fieldErrors: { sessionId: "Buổi đã huỷ, không ghi chi vào buổi này." } };
  }

  const amount = quantity * unitPrice!;
  const values = { monthId: ctx.month.id, sessionId, purchasedOn, title, category, quantity, unitPrice: unitPrice!, amount, payerMemberId: payer };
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

// ---------- Fees ----------

/** Host records what a member paid for a session. 0 removes the record. */
export async function confirmFee(slug: string, sessionId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const access = await hostMonth(slug, formStr(formData, "ym"));
  if (!access.ok) return { error: access.error };
  const { ctx, viewer } = access;
  const session = ctx.sessions.find((s) => s.id === sessionId);
  if (!session) return { error: "Không tìm thấy buổi." };
  const memberId = formStr(formData, "memberId");
  if (!session.attendeeIds.includes(memberId)) return { error: "Người này không có mặt buổi đó." };
  const amount = formMoney(formData, "amount") ?? 0;
  const db = await getDb();
  const where = and(eq(schema.feePayments.sessionId, sessionId), eq(schema.feePayments.memberId, memberId));
  if (amount <= 0) {
    await db.delete(schema.feePayments).where(where);
    return { success: "Đã bỏ khoản phí này." };
  }
  const [row] = await db.select().from(schema.feePayments).where(where).limit(1);
  if (row) await db.update(schema.feePayments).set({ amount, status: "confirmed" }).where(eq(schema.feePayments.id, row.id));
  else await db.insert(schema.feePayments).values({ monthId: ctx.month.id, sessionId, memberId, amount, status: "confirmed" });
  const name = ctx.memberById.get(memberId)?.name ?? "";
  await logActivity(ctx.group.id, actorName(viewer), "fee.confirm", `${name} · ${session.playDate}`);
  return { success: "Đã ghi nhận phí." };
}
