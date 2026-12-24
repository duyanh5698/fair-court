"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { getDb, schema } from "@/db";
import { grantGroupPass, grantHostPass, openAttempt, revokeHostPass, TOO_MANY_ATTEMPTS, verifyPinHash } from "@/server/auth";
import { findGroupBySlug } from "@/server/data";
import { requireGroupWrite, requireMemberEdit, type Viewer } from "@/server/access";
import { logActivity } from "@/server/log";
import { flash } from "@/server/flash";
import { parseImageUpload } from "@/server/images";
import type { ActionState } from "@/lib/action-state";
import { formStr, isPin } from "@/lib/form";
import { BANKS } from "@/lib/banks";

const GENDERS = ["nam", "nu"] as const;
const QR_MAX_BYTES = 580 * 1024;

const actorName = (viewer: Viewer) => (viewer.admin ? "Admin" : viewer.hostPass ? "Host" : "Người xem");

/** Group code: the page for everyone who can read the group. */
export async function enterGroup(slug: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const group = await findGroupBySlug(slug);
  if (!group) return { error: "Không tìm thấy nhóm." };
  const pin = formStr(formData, "pin");
  if (!isPin(pin)) return { fieldErrors: { pin: "Nhập đủ 6 số." } };
  const attempt = await openAttempt(`pin:${group.id}`);
  if (!attempt) return { error: TOO_MANY_ATTEMPTS };
  if (!verifyPinHash(pin, group.pinHash)) {
    attempt.fail();
    return { fieldErrors: { pin: "Mã nhóm chưa đúng." } };
  }
  await grantGroupPass(group.id, group.pinHash);
  redirect(`/g/${slug}`);
}

/** Host code: after a correct code the device is in host mode, and the user lands on the group home. */
export async function enterHostPin(slug: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const group = await findGroupBySlug(slug);
  if (!group) return { error: "Không tìm thấy nhóm." };
  const pin = formStr(formData, "hostPin");
  if (!isPin(pin)) return { fieldErrors: { hostPin: "Nhập đủ 6 số." } };
  const attempt = await openAttempt(`host:${group.id}`);
  if (!attempt) return { error: TOO_MANY_ATTEMPTS };
  if (!verifyPinHash(pin, group.hostPinHash)) {
    attempt.fail();
    return { fieldErrors: { hostPin: "Mã host chưa đúng." } };
  }
  await grantHostPass(group.id, group.hostPinHash);
  await flash("Đã vào chế độ host. Bạn có thể ghi và sửa mọi thứ trên máy này.");
  redirect(`/g/${slug}`);
}

export async function leaveHostMode(slug: string) {
  const group = await findGroupBySlug(slug);
  if (!group) return;
  await revokeHostPass(group.id);
  await flash("Đã thoát chế độ host.");
  redirect(`/g/${slug}`);
}

/** Host or admin adds a member. */
export async function addMember(_: ActionState, formData: FormData): Promise<ActionState> {
  let access: Awaited<ReturnType<typeof requireGroupWrite>>;
  try {
    access = await requireGroupWrite(formStr(formData, "slug"));
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Không thêm được thành viên." };
  }
  const { group, members, viewer } = access;
  const name = formStr(formData, "name");
  const gender = formStr(formData, "gender");
  const fieldErrors: Record<string, string> = {};
  if (name.length < 1) fieldErrors.name = "Nhập họ tên.";
  if (!GENDERS.includes(gender as (typeof GENDERS)[number])) fieldErrors.gender = "Chọn giới tính.";
  if (Object.keys(fieldErrors).length) return { fieldErrors };
  if (members.some((m) => m.name.toLowerCase() === name.toLowerCase())) {
    return { fieldErrors: { name: "Đã có thành viên trùng tên. Thêm chữ phân biệt, ví dụ “Hùng B”." } };
  }
  const db = await getDb();
  await db.insert(schema.members).values({ groupId: group.id, name, gender });
  await logActivity(group.id, actorName(viewer), "member.add", name);
  return { success: `Đã thêm ${name}.` };
}

/** Anyone with the group code edits a member: name, gender, still playing or not. */
export async function updateMember(_: ActionState, formData: FormData): Promise<ActionState> {
  let access: Awaited<ReturnType<typeof requireMemberEdit>>;
  try {
    access = await requireMemberEdit(formStr(formData, "slug"));
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Không lưu được." };
  }
  const { group, members, viewer } = access;
  const memberId = formStr(formData, "memberId");
  const member = members.find((m) => m.id === memberId);
  if (!member) return { error: "Không tìm thấy thành viên." };
  const name = formStr(formData, "name");
  if (!name) return { fieldErrors: { name: "Nhập họ tên." } };
  const gender = formStr(formData, "gender") || member.gender;
  if (!GENDERS.includes(gender as (typeof GENDERS)[number])) return { fieldErrors: { gender: "Chọn giới tính." } };
  if (members.some((m) => m.id !== memberId && m.name.toLowerCase() === name.toLowerCase())) {
    return { fieldErrors: { name: "Đã có thành viên trùng tên." } };
  }
  const active = formStr(formData, "active") !== "0";
  const db = await getDb();
  await db.update(schema.members).set({ name, gender, active }).where(eq(schema.members.id, memberId));
  await logActivity(group.id, actorName(viewer), "member.update", member.name === name ? name : `${member.name} → ${name}`);
  return { success: "Đã lưu thành viên." };
}

/** Anyone with the group code saves a member's bank account (for VietQR). */
export async function saveBankAccount(slug: string, _: ActionState, formData: FormData): Promise<ActionState> {
  let access: Awaited<ReturnType<typeof requireMemberEdit>>;
  try {
    access = await requireMemberEdit(slug);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Không lưu được." };
  }
  const { group, members, viewer } = access;
  const memberId = formStr(formData, "memberId");
  const member = members.find((m) => m.id === memberId);
  if (!member) return { error: "Không tìm thấy thành viên." };
  const bankCode = formStr(formData, "bankCode") || null;
  const bankAccount = formStr(formData, "bankAccount").replace(/\s+/g, "") || null;
  const bankHolder = formStr(formData, "bankHolder") || null;
  if (bankCode && !BANKS.some((b) => b.code === bankCode)) return { fieldErrors: { bankCode: "Chọn ngân hàng trong danh sách." } };
  if (bankAccount && !/^\d{6,20}$/.test(bankAccount)) return { fieldErrors: { bankAccount: "Số tài khoản chỉ gồm số (6–20 chữ số)." } };
  // Transfers need both; emptying the number of a saved account removes the account
  if (bankAccount && !bankCode) return { fieldErrors: { bankCode: "Chọn ngân hàng của số tài khoản này." } };
  if (!bankAccount && !member.bankAccount) return { fieldErrors: { bankAccount: "Nhập số tài khoản." } };
  const db = await getDb();
  if (!bankAccount) {
    await db.update(schema.members).set({ bankCode: null, bankAccount: null, bankHolder: null }).where(eq(schema.members.id, memberId));
    await logActivity(group.id, actorName(viewer), "member.bank", member.name);
    return { success: `Đã xoá tài khoản của ${member.name}.` };
  }
  await db.update(schema.members).set({ bankCode, bankAccount, bankHolder }).where(eq(schema.members.id, memberId));
  await logActivity(group.id, actorName(viewer), "member.bank", member.name);
  return { success: `Đã lưu tài khoản của ${member.name}.` };
}

/** Anyone with the group code uploads a QR for a member: "host" (receives fees) or "payer" (receives refunds). */
export async function uploadQr(slug: string, _: ActionState, formData: FormData): Promise<ActionState> {
  let access: Awaited<ReturnType<typeof requireMemberEdit>>;
  try {
    access = await requireMemberEdit(slug);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Không lưu được QR." };
  }
  const { group, members, viewer } = access;
  const kind = formStr(formData, "kind");
  if (kind !== "host" && kind !== "payer") return { error: "Loại QR không hợp lệ." };
  const memberId = formStr(formData, "memberId");
  const member = members.find((m) => m.id === memberId);
  if (!member) return { error: "Không tìm thấy thành viên." };
  const parsed = parseImageUpload(formStr(formData, "image"), QR_MAX_BYTES);
  if ("error" in parsed) return { error: parsed.error };
  const dataUrl = `data:${parsed.mimeType};base64,${parsed.data}`;
  const db = await getDb();
  const existing = (await db.select().from(schema.memberQrCodes).where(eq(schema.memberQrCodes.memberId, memberId))).find((r) => r.kind === kind);
  if (existing) {
    await db.update(schema.memberQrCodes).set({ image: dataUrl, version: existing.version + 1 }).where(eq(schema.memberQrCodes.id, existing.id));
  } else {
    await db.insert(schema.memberQrCodes).values({ memberId, kind, image: dataUrl, version: 1 });
  }
  await logActivity(group.id, actorName(viewer), "qr.upload", `${kind} · ${member.name}`);
  return { success: "Đã lưu mã QR." };
}

export async function removeQr(slug: string, memberId: string, kind: "host" | "payer"): Promise<ActionState> {
  let access: Awaited<ReturnType<typeof requireMemberEdit>>;
  try {
    access = await requireMemberEdit(slug);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Không xoá được QR." };
  }
  const { group, members, viewer } = access;
  const member = members.find((m) => m.id === memberId);
  if (!member) return { error: "Không tìm thấy thành viên." };
  const db = await getDb();
  const rows = await db.select().from(schema.memberQrCodes).where(eq(schema.memberQrCodes.memberId, memberId));
  for (const r of rows.filter((x) => x.kind === kind)) {
    await db.update(schema.memberQrCodes).set({ image: null, version: r.version + 1 }).where(eq(schema.memberQrCodes.id, r.id));
  }
  await logActivity(group.id, actorName(viewer), "qr.remove", `${kind} · ${member.name}`);
  return { success: "Đã xoá mã QR." };
}
