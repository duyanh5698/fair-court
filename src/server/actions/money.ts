"use server";

import { and, eq } from "drizzle-orm";

import { getDb, schema } from "@/db";
import { canEditExpense, canManageSession, isMonthHost, isHostOfSession } from "@/server/access";
import { requireMonthWrite } from "@/server/guard";
import { logActivity } from "@/server/log";
import { computeMonth } from "@/lib/ledger";
import type { ActionState } from "@/lib/action-state";
import { formInt, formMoney, formStr, isIsoDate, ymLabel } from "@/lib/form";

const SESSION_STATUSES = ["planned", "played", "cancelled"] as const;
const EXPENSE_CATEGORIES = ["cau", "san", "nuoc", "khac"] as const;

function monthOpenError(status: string): ActionState | null {
  return status === "settled" ? { error: "Tháng đã khoá tất toán. Admin cần mở khoá để sửa." } : null;
}

// ---------- Sessions ----------

export async function createSession(slug: string, ym: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { ctx, viewer } = await requireMonthWrite(slug, ym);
  const locked = monthOpenError(ctx.month.status);
  if (locked) return locked;
  if (!viewer.admin && !viewer.memberId) return { error: "Hãy chọn bạn là ai trước." };
  const playDate = formStr(formData, "playDate");
  if (!isIsoDate(playDate)) return { fieldErrors: { playDate: "Chọn ngày chơi." } };
  const d = new Date(`${playDate}T00:00:00Z`);
  if (d.getUTCFullYear() !== ctx.month.year || d.getUTCMonth() + 1 !== ctx.month.month) {
    return { fieldErrors: { playDate: `Ngày phải thuộc tháng ${ctx.month.month}/${ctx.month.year}.` } };
  }
  const courtName = formStr(formData, "courtName") || null;
  const timeLabel = formStr(formData, "timeLabel") || null;
  const courtFee = formMoney(formData, "courtFee") ?? ctx.month.courtFeeDefault;
  const hostRaw = formStr(formData, "hostMemberId");
  const hostMemberId = hostRaw || viewer.memberId || ctx.month.hostMemberId || null;
  if (ctx.sessions.some((s) => s.playDate === playDate && (s.courtName ?? "") === (courtName ?? "") && s.status !== "cancelled")) {
    return { error: "Đã có buổi cùng ngày và cùng sân. Đổi tên sân hoặc chọn ngày khác." };
  }
  const db = await getDb();
  await db.insert(schema.sessions).values({
    monthId: ctx.month.id,
    playDate,
    courtName,
    timeLabel,
    courtFee,
    hostMemberId,
    status: "planned",
  });
  await logActivity(ctx.group.id, viewer.memberName ?? "Admin", "session.create", playDate);
  return { success: "Đã thêm buổi chơi." };
}

export async function updateSession(slug: string, sessionId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { ctx, viewer } = await requireMonthWrite(slug, formStr(formData, "ym"));
  const locked = monthOpenError(ctx.month.status);
  if (locked) return locked;
  const session = ctx.sessions.find((s) => s.id === sessionId);
  if (!session) return { error: "Không tìm thấy buổi." };
  if (!canManageSession(viewer, session, ctx.month.status)) return { error: "Chỉ host của buổi này mới sửa được." };
  const courtFee = formMoney(formData, "courtFee");
  if (courtFee === null || courtFee < 0) return { fieldErrors: { courtFee: "Nhập giá sân hợp lệ." } };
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
      status: statusRaw as (typeof SESSION_STATUSES)[number],
      hostMemberId,
      timeLabel: formStr(formData, "timeLabel") || null,
      courtName: formStr(formData, "courtName") || null,
      note: formStr(formData, "note") || null,
    })
    .where(eq(schema.sessions.id, sessionId));
  await logActivity(ctx.group.id, viewer.memberName ?? "Admin", "session.update", session.playDate);
  return { success: "Đã lưu buổi chơi." };
}

export async function deleteSession(slug: string, sessionId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { ctx, viewer } = await requireMonthWrite(slug, formStr(formData, "ym"));
  const locked = monthOpenError(ctx.month.status);
  if (locked) return locked;
  const session = ctx.sessions.find((s) => s.id === sessionId);
  if (!session) return { error: "Không tìm thấy buổi." };
  if (!canManageSession(viewer, session, ctx.month.status)) return { error: "Chỉ host của buổi này mới xoá được." };
  if (ctx.expenses.some((e) => e.sessionId === sessionId)) return { error: "Xoá các khoản chi của buổi trước." };
  if (ctx.payments.some((p) => p.sessionId === sessionId)) return { error: "Buổi đã có khoản phí. Đánh dấu huỷ thay vì xoá." };
  const db = await getDb();
  await db.delete(schema.sessions).where(eq(schema.sessions.id, sessionId));
  await logActivity(ctx.group.id, viewer.memberName ?? "Admin", "session.delete", session.playDate);
  return { success: "Đã xoá buổi." };
}

// ---------- Attendance ----------

/** One session's attendance from checkboxes named m_<memberId>. */
export async function saveAttendance(slug: string, sessionId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { ctx, viewer } = await requireMonthWrite(slug, formStr(formData, "ym"));
  const locked = monthOpenError(ctx.month.status);
  if (locked) return locked;
  const session = ctx.sessions.find((s) => s.id === sessionId);
  if (!session) return { error: "Không tìm thấy buổi." };
  if (!canManageSession(viewer, session, ctx.month.status)) return { error: "Chỉ host của buổi này mới điểm danh." };
  const chosen = ctx.members.filter((m) => m.active && formData.get(`m_${m.id}`) === "1").map((m) => m.id);
  await applyAttendance(sessionId, chosen);
  await logActivity(ctx.group.id, viewer.memberName ?? "Admin", "attendance.save", `${session.playDate}: ${chosen.length} người`);
  return { success: `Đã điểm danh ${chosen.length} người.` };
}

/**
 * Whole month grid. Each editable session sends a hidden marker s__<sessionId>, and its checkboxes a__<sessionId>__<memberId>.
 * Sessions without the marker are left untouched, so a row the viewer cannot edit is never cleared.
 */
export async function saveAttendanceGrid(slug: string, ym: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { ctx, viewer } = await requireMonthWrite(slug, ym);
  const locked = monthOpenError(ctx.month.status);
  if (locked) return locked;
  let saved = 0;
  let skipped = 0;
  for (const session of ctx.sessions) {
    if (!formData.has(`s__${session.id}`)) continue;
    if (!canManageSession(viewer, session, ctx.month.status)) {
      skipped++;
      continue;
    }
    const chosen = ctx.members
      .filter((m) => m.active && formData.get(`a__${session.id}__${m.id}`) === "1")
      .map((m) => m.id);
    const before = session.attendeeIds.slice().sort().join(",");
    if (before !== chosen.slice().sort().join(",")) {
      await applyAttendance(session.id, chosen);
      saved++;
    }
  }
  await logActivity(ctx.group.id, viewer.memberName ?? "Admin", "attendance.grid", `${saved} buổi đổi`);
  if (saved === 0 && skipped === 0) return { success: "Không có thay đổi." };
  return {
    success: `Đã lưu ${saved} buổi.${skipped ? ` Bỏ qua ${skipped} buổi bạn không phải host.` : ""}`,
  };
}

async function applyAttendance(sessionId: string, memberIds: string[]) {
  const db = await getDb();
  await db.delete(schema.attendances).where(eq(schema.attendances.sessionId, sessionId));
  if (memberIds.length) {
    await db.insert(schema.attendances).values(memberIds.map((memberId) => ({ sessionId, memberId })));
  }
}

// ---------- Expenses ----------

export async function saveExpense(slug: string, ym: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { ctx, viewer } = await requireMonthWrite(slug, ym);
  const locked = monthOpenError(ctx.month.status);
  if (locked) return locked;
  if (!viewer.admin && !viewer.memberId) return { error: "Hãy chọn bạn là ai trước." };

  const editingId = formStr(formData, "id");
  const existing = editingId ? ctx.expenses.find((e) => e.id === editingId) : undefined;
  if (editingId && !existing) return { error: "Không tìm thấy khoản chi." };
  if (existing && !canEditExpense(viewer, existing, { month: ctx.month, sessions: ctx.sessions })) {
    return { error: "Chỉ người chi, host của buổi hoặc host tháng mới sửa được khoản này." };
  }

  const purchasedOn = formStr(formData, "purchasedOn");
  const title = formStr(formData, "title");
  const category = formStr(formData, "category");
  const quantity = formInt(formData, "quantity") ?? 1;
  const unitPrice = formMoney(formData, "unitPrice");
  const payerRaw = formStr(formData, "payerMemberId") || viewer.memberId || "";
  const sessionRaw = formStr(formData, "sessionId");
  const fieldErrors: Record<string, string> = {};
  if (!isIsoDate(purchasedOn)) fieldErrors.purchasedOn = "Chọn ngày mua.";
  if (title.length < 2) fieldErrors.title = "Nhập tên khoản chi.";
  if (!(EXPENSE_CATEGORIES as readonly string[]).includes(category)) fieldErrors.category = "Chọn loại chi.";
  if (quantity < 1) fieldErrors.quantity = "Số lượng ít nhất là 1.";
  if (unitPrice === null || unitPrice < 0) fieldErrors.unitPrice = "Nhập đơn giá hợp lệ.";
  if (!payerRaw || !ctx.members.some((m) => m.id === payerRaw)) fieldErrors.payerMemberId = "Chọn người chi.";
  if (sessionRaw && !ctx.sessions.some((s) => s.id === sessionRaw)) fieldErrors.sessionId = "Buổi không thuộc tháng này.";
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  // A non-admin who is not host of the target session may only spend as themselves
  if (!viewer.admin && !viewer.hostPass && payerRaw !== viewer.memberId) {
    return { fieldErrors: { payerMemberId: "Chỉ host mới ghi khoản chi của người khác." } };
  }

  const sessionId = sessionRaw || null;
  if (sessionId) {
    const target = ctx.sessions.find((s) => s.id === sessionId)!;
    if (target.status === "cancelled") return { fieldErrors: { sessionId: "Buổi đã huỷ, không ghi chi vào buổi này." } };
  }
  const amount = quantity * unitPrice!;
  const values = {
    monthId: ctx.month.id,
    sessionId,
    purchasedOn,
    title,
    category,
    quantity,
    unitPrice: unitPrice!,
    amount,
    payerMemberId: payerRaw,
  };
  const db = await getDb();
  if (existing) {
    await db.update(schema.expenses).set(values).where(eq(schema.expenses.id, existing.id));
  } else {
    await db.insert(schema.expenses).values(values);
  }
  await logActivity(ctx.group.id, viewer.memberName ?? "Admin", existing ? "expense.update" : "expense.create", `${title} · ${amount}`);
  return { success: existing ? "Đã lưu khoản chi." : "Đã thêm khoản chi." };
}

export async function deleteExpense(slug: string, ym: string, expenseId: string, _: ActionState, formData?: FormData): Promise<ActionState> {
  const { ctx, viewer } = await requireMonthWrite(slug, ym);
  const locked = monthOpenError(ctx.month.status);
  if (locked) return locked;
  const existing = ctx.expenses.find((e) => e.id === expenseId);
  if (!existing) return { error: "Không tìm thấy khoản chi." };
  if (!canEditExpense(viewer, existing, { month: ctx.month, sessions: ctx.sessions })) {
    return { error: "Bạn không có quyền xoá khoản này." };
  }
  const db = await getDb();
  await db.delete(schema.expenses).where(eq(schema.expenses.id, expenseId));
  await logActivity(ctx.group.id, viewer.memberName ?? "Admin", "expense.delete", `${existing.title} · ${existing.amount}`);
  void formData;
  return { success: "Đã xoá khoản chi." };
}

// ---------- Fee payments (per member per session) ----------

/** A member reports that they paid their fee for a session; the host confirms it. */
export async function reportFee(slug: string, sessionId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { ctx, viewer } = await requireMonthWrite(slug, formStr(formData, "ym"));
  const locked = monthOpenError(ctx.month.status);
  if (locked) return locked;
  const session = ctx.sessions.find((s) => s.id === sessionId);
  if (!session) return { error: "Không tìm thấy buổi." };
  const memberId = viewer.memberId;
  if (!memberId || !session.attendeeIds.includes(memberId)) return { error: "Chỉ người có mặt buổi này mới báo đã đóng." };
  const amount = formMoney(formData, "amount");
  if (!amount || amount <= 0) return { fieldErrors: { amount: "Nhập số tiền đã chuyển." } };
  await upsertPayment(ctx.month.id, sessionId, memberId, amount, "reported", null);
  await logActivity(ctx.group.id, viewer.memberName ?? "", "fee.report", session.playDate);
  return { success: "Đã báo đã đóng. Host sẽ xác nhận." };
}

/** Host confirms a member's payment (or records it directly). amount 0 removes the payment. */
export async function confirmFee(slug: string, sessionId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { ctx, viewer } = await requireMonthWrite(slug, formStr(formData, "ym"));
  const locked = monthOpenError(ctx.month.status);
  if (locked) return locked;
  const session = ctx.sessions.find((s) => s.id === sessionId);
  if (!session) return { error: "Không tìm thấy buổi." };
  if (!isHostOfSession(viewer, session)) return { error: "Chỉ host của buổi này mới xác nhận phí." };
  const memberId = formStr(formData, "memberId");
  if (!session.attendeeIds.includes(memberId)) return { error: "Người này không có mặt buổi đó." };
  const amount = formMoney(formData, "amount") ?? 0;
  if (amount <= 0) {
    const db = await getDb();
    await db
      .delete(schema.feePayments)
      .where(and(eq(schema.feePayments.sessionId, sessionId), eq(schema.feePayments.memberId, memberId)));
    return { success: "Đã bỏ khoản phí này." };
  }
  await upsertPayment(ctx.month.id, sessionId, memberId, amount, "confirmed", viewer.memberId);
  const name = ctx.memberById.get(memberId)?.name ?? "";
  await logActivity(ctx.group.id, viewer.memberName ?? "Admin", "fee.confirm", `${name} · ${session.playDate}`);
  return { success: "Đã xác nhận phí." };
}

async function upsertPayment(
  monthId: string,
  sessionId: string,
  memberId: string,
  amount: number,
  status: "reported" | "confirmed",
  confirmedBy: string | null,
) {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(schema.feePayments)
    .where(and(eq(schema.feePayments.sessionId, sessionId), eq(schema.feePayments.memberId, memberId)))
    .limit(1);
  if (row) {
    await db
      .update(schema.feePayments)
      .set({ amount, status, confirmedByMemberId: status === "confirmed" ? confirmedBy : null })
      .where(eq(schema.feePayments.id, row.id));
  } else {
    await db.insert(schema.feePayments).values({
      monthId,
      sessionId,
      memberId,
      amount,
      status,
      confirmedByMemberId: status === "confirmed" ? confirmedBy : null,
    });
  }
}

// ---------- Settlement ----------

/** Rebuilds the month's transfer list from the current ledger (pending transfers are replaced). */
export async function saveSettlement(slug: string, ym: string, _: ActionState, formData?: FormData): Promise<ActionState> {
  const { ctx, viewer } = await requireMonthWrite(slug, ym);
  if (!isMonthHost(viewer, ctx)) return { error: "Chỉ host tháng (hoặc admin) lập tất toán." };
  const locked = monthOpenError(ctx.month.status);
  if (locked) return locked;
  const ledger = computeMonth(ctx.ledgerInput);
  const db = await getDb();
  await db.delete(schema.transfers).where(and(eq(schema.transfers.monthId, ctx.month.id), eq(schema.transfers.status, "pending")));
  if (ledger.transfers.length) {
    await db.insert(schema.transfers).values(
      ledger.transfers.map((t) => ({ monthId: ctx.month.id, fromMemberId: t.fromId, toMemberId: t.toId, amount: t.amount })),
    );
  }
  await logActivity(ctx.group.id, viewer.memberName ?? "Admin", "settle.save", `${ledger.transfers.length} lượt chuyển`);
  void formData;
  return { success: `Đã lập ${ledger.transfers.length} lượt chuyển.` };
}

export async function setTransferStatus(slug: string, ym: string, transferId: string, status: "sent" | "confirmed", _: ActionState, formData?: FormData): Promise<ActionState> {
  const { ctx, viewer } = await requireMonthWrite(slug, ym);
  const transfer = ctx.transfers.find((t) => t.id === transferId);
  if (!transfer) return { error: "Không tìm thấy lượt chuyển." };
  const isSender = viewer.memberId === transfer.fromMemberId;
  const isReceiver = viewer.memberId === transfer.toMemberId;
  const allowed =
    viewer.admin ||
    (status === "sent" && isSender) ||
    (status === "confirmed" && (isReceiver || isMonthHost(viewer, ctx)));
  if (!allowed) return { error: "Bạn không phải người chuyển hoặc người nhận của lượt này." };
  const db = await getDb();
  await db.update(schema.transfers).set({ status }).where(eq(schema.transfers.id, transferId));
  await logActivity(ctx.group.id, viewer.memberName ?? "Admin", `transfer.${status}`, String(transfer.amount));
  void formData;
  return { success: status === "sent" ? "Đã đánh dấu đã chuyển." : "Đã xác nhận nhận tiền." };
}

export async function lockMonthAsHost(slug: string, ym: string, _: ActionState, formData?: FormData): Promise<ActionState> {
  const { ctx, viewer } = await requireMonthWrite(slug, ym);
  if (!isMonthHost(viewer, ctx)) return { error: "Chỉ host tháng (hoặc admin) chốt tháng." };
  const ledger = computeMonth(ctx.ledgerInput);
  if (ledger.totals.lessons === 0) return { error: "Tháng chưa có buổi nào có người." };
  if (ledger.unassignedPayer > 0) return { error: "Còn khoản chi chưa có người chi. Ghi người chi trước khi chốt." };
  if (ledger.unallocated > 0) return { error: "Còn khoản chi cả tháng nhưng chưa có buổi nào để phân bổ." };
  if (ctx.sessions.some((s) => s.status !== "cancelled" && !s.hostMemberId)) return { error: "Còn buổi chưa có host." };
  if (!ctx.transfers.length && ledger.transfers.length) return { error: "Hãy lập tất toán trước khi chốt tháng." };
  const db = await getDb();
  await db.update(schema.months).set({ status: "settled" }).where(eq(schema.months.id, ctx.month.id));
  await logActivity(ctx.group.id, viewer.memberName ?? "Admin", "month.lock", ymLabel(ctx.month.year, ctx.month.month));
  void formData;
  return { success: "Đã chốt tháng." };
}
