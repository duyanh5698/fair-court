"use server";

import { eq } from "drizzle-orm";

import { getDb, schema } from "@/db";
import {
  allowAttempt,
  clearChosenMemberId,
  getDeviceId,
  grantGroupPass,
  grantHostPass,
  revokeHostPass,
  setChosenMemberId,
  verifyPinHash,
} from "@/server/auth";
import { findGroupBySlug, listMembers } from "@/server/data";
import { requireGroupWrite } from "@/server/access";
import { logActivity } from "@/server/log";
import type { ActionState } from "@/lib/action-state";
import { formStr, isPin } from "@/lib/form";
import { redirect } from "next/navigation";
import { BANKS } from "@/lib/banks";
import { parseImageUpload } from "@/server/images";

const QR_MAX_BYTES = 580 * 1024;

export async function enterGroup(slug: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const group = await findGroupBySlug(slug);
  if (!group) return { error: "Không tìm thấy nhóm." };
  const pin = formStr(formData, "pin");
  if (!isPin(pin)) return { fieldErrors: { pin: "Nhập đủ 6 số." } };
  const device = (await getDeviceId()) ?? "anon";
  if (!allowAttempt(`pin:${device}:${group.id}`)) return { error: "Nhập sai nhiều lần. Thử lại sau một phút." };
  if (!verifyPinHash(pin, group.pinHash)) return { fieldErrors: { pin: "Mã chưa đúng." } };
  await grantGroupPass(group.id, group.pinHash);
  redirect(`/g/${slug}/choose`);
}

export async function chooseMember(slug: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const group = await findGroupBySlug(slug);
  if (!group) return { error: "Không tìm thấy nhóm." };
  const memberId = formStr(formData, "memberId");
  const members = await listMembers(group.id);
  const member = members.find((m) => m.id === memberId && m.active);
  if (!member) return { error: "Chọn tên trong danh sách." };
  await setChosenMemberId(group.id, member.id);
  await logActivity(group.id, member.name, "identity.choose", "");
  redirect(`/g/${slug}`);
}

/** Plain form submit (one tap on a name): sets the identity, then goes to the group. */
export async function pickMember(slug: string, formData: FormData) {
  const group = await findGroupBySlug(slug);
  if (!group) redirect("/");
  const memberId = formStr(formData, "memberId");
  const members = await listMembers(group.id);
  const member = members.find((m) => m.id === memberId && m.active);
  if (!member) redirect(`/g/${slug}/choose`);
  await setChosenMemberId(group.id, member.id);
  await logActivity(group.id, member.name, "identity.choose", "");
  redirect(`/g/${slug}`);
}

export async function forgetMe(slug: string) {
  const group = await findGroupBySlug(slug);
  if (!group) return;
  await clearChosenMemberId(group.id);
  await revokeHostPass(group.id);
  redirect(`/g/${slug}/choose`);
}

export async function enterHostPin(slug: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const group = await findGroupBySlug(slug);
  if (!group) return { error: "Không tìm thấy nhóm." };
  const pin = formStr(formData, "hostPin");
  if (!isPin(pin)) return { fieldErrors: { hostPin: "Nhập đủ 6 số." } };
  const device = (await getDeviceId()) ?? "anon";
  if (!allowAttempt(`host:${device}:${group.id}`)) return { error: "Nhập sai nhiều lần. Thử lại sau một phút." };
  if (!verifyPinHash(pin, group.hostPinHash)) return { fieldErrors: { hostPin: "Mã host chưa đúng." } };
  await grantHostPass(group.id, group.hostPinHash);
  return { success: "Đã vào chế độ host trên máy này." };
}

export async function leaveHostMode(slug: string) {
  const group = await findGroupBySlug(slug);
  if (!group) return;
  await revokeHostPass(group.id);
  redirect(`/g/${slug}`);
}

export async function saveBankAccount(slug: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { group, members, viewer } = await requireGroupWrite(slug);
  const memberId = formStr(formData, "memberId") || viewer.memberId || "";
  if (!viewer.admin && memberId !== viewer.memberId) return { error: "Chỉ sửa tài khoản của chính mình." };
  const member = members.find((m) => m.id === memberId);
  if (!member) return { error: "Không tìm thấy thành viên." };
  const bankCode = formStr(formData, "bankCode") || null;
  const bankAccount = formStr(formData, "bankAccount").replace(/\s+/g, "") || null;
  const bankHolder = formStr(formData, "bankHolder") || null;
  if (bankCode && !BANKS.some((b) => b.code === bankCode)) return { fieldErrors: { bankCode: "Chọn ngân hàng trong danh sách." } };
  if (bankAccount && !/^\d{6,20}$/.test(bankAccount)) return { fieldErrors: { bankAccount: "Số tài khoản chỉ gồm số (6–20 chữ số)." } };
  const db = await getDb();
  await db
    .update(schema.members)
    .set({ bankCode, bankAccount, bankHolder })
    .where(eq(schema.members.id, memberId));
  await logActivity(group.id, viewer.memberName ?? "Admin", "member.bank", member.name);
  return { success: "Đã lưu tài khoản nhận tiền." };
}

export async function setQrSource(slug: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { group, members, viewer } = await requireGroupWrite(slug);
  const memberId = formStr(formData, "memberId") || viewer.memberId || "";
  if (!viewer.admin && memberId !== viewer.memberId) return { error: "Chỉ đổi QR của chính mình." };
  const source = formStr(formData, "qrSource");
  if (source !== "image" && source !== "bank") return { error: "Chọn ảnh QR hoặc tài khoản." };
  if (!members.some((m) => m.id === memberId)) return { error: "Không tìm thấy thành viên." };
  const db = await getDb();
  await db.update(schema.members).set({ qrSource: source }).where(eq(schema.members.id, memberId));
  await logActivity(group.id, viewer.memberName ?? "Admin", "member.qr_source", source);
  return { success: "Đã chọn nguồn QR." };
}

/**
 * QR rules (PLANNER §3.4): a "host" QR (receives fees) is for members who host a session;
 * a "payer" QR (receives refunds) is for members who paid an expense. Admin can set any.
 */
export async function uploadQr(slug: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { group, members, viewer } = await requireGroupWrite(slug);
  const kind = formStr(formData, "kind");
  if (kind !== "host" && kind !== "payer") return { error: "Loại QR không hợp lệ." };
  const memberId = formStr(formData, "memberId") || viewer.memberId || "";
  if (!viewer.admin && memberId !== viewer.memberId) return { error: "Chỉ thêm QR của chính mình." };
  if (!members.some((m) => m.id === memberId)) return { error: "Không tìm thấy thành viên." };

  const db = await getDb();
  if (!viewer.admin) {
    if (kind === "host") {
      if (!viewer.hostPass) return { error: "Vào chế độ host bằng mã host trước." };
      const hosts = await db
        .select({ id: schema.sessions.id })
        .from(schema.sessions)
        .where(eq(schema.sessions.hostMemberId, memberId))
        .limit(1);
      if (!hosts.length) return { error: "Chỉ host của một buổi mới thêm QR nhận phí." };
    } else {
      const paid = await db.select({ id: schema.expenses.id }).from(schema.expenses).where(eq(schema.expenses.payerMemberId, memberId)).limit(1);
      if (!paid.length) return { error: "Chỉ người đã chi tiền mới thêm QR hoàn trả." };
    }
  }

  const dataUrl = formStr(formData, "image");
  const parsed = parseImageUpload(dataUrl, QR_MAX_BYTES);
  if ("error" in parsed) return { error: parsed.error };
  const existing = (await db.select().from(schema.memberQrCodes).where(eq(schema.memberQrCodes.memberId, memberId))).find(
    (r) => r.kind === kind,
  );
  if (existing) {
    await db
      .update(schema.memberQrCodes)
      .set({ image: dataUrl, version: existing.version + 1 })
      .where(eq(schema.memberQrCodes.id, existing.id));
  } else {
    await db.insert(schema.memberQrCodes).values({ memberId, kind, image: dataUrl, version: 1 });
  }
  const name = members.find((m) => m.id === memberId)?.name ?? "";
  await logActivity(group.id, viewer.memberName ?? "Admin", "qr.upload", `${kind} · ${name}`);
  return { success: "Đã lưu mã QR." };
}

export async function removeQr(slug: string, memberId: string, kind: "host" | "payer") {
  const { group, viewer } = await requireGroupWrite(slug);
  if (!viewer.admin && memberId !== viewer.memberId) throw new Error("Chỉ xoá QR của chính mình.");
  const db = await getDb();
  const rows = await db.select().from(schema.memberQrCodes).where(eq(schema.memberQrCodes.memberId, memberId));
  for (const r of rows.filter((x) => x.kind === kind)) {
    await db.update(schema.memberQrCodes).set({ image: null, version: r.version + 1 }).where(eq(schema.memberQrCodes.id, r.id));
  }
  await logActivity(group.id, viewer.memberName ?? "Admin", "qr.remove", kind);
}
