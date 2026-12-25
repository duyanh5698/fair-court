"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { getDb, schema } from "@/db";
import { grantGroupPass, grantHostPass, hashPin, checkAdminCredentials, endAdminSession, isAdmin, openAttempt, requireAdmin, startAdminSession, TOO_MANY_ATTEMPTS } from "@/server/auth";
import { requireManagerOfGroup } from "@/server/access";
import { findGroupBySlug, findMonth } from "@/server/data";
import { logActivity } from "@/server/log";
import { flash } from "@/server/flash";
import type { ActionState } from "@/lib/action-state";
import { formInt, formMoney, formStr, isPin, ymLabel } from "@/lib/form";
import { sameName } from "@/lib/same-name";
import { slugify } from "@/lib/slug";

const actorName = (viewer: { admin: boolean }) => (viewer.admin ? "Admin" : "Host");

export async function loginAdmin(_: ActionState, formData: FormData): Promise<ActionState> {
  const email = formStr(formData, "email");
  const password = formStr(formData, "password");
  const attempt = await openAttempt("admin");
  if (!attempt) return { error: TOO_MANY_ATTEMPTS };
  if (!checkAdminCredentials(email, password)) {
    attempt.fail();
    return { error: "Email hoặc mật khẩu không đúng." };
  }
  await startAdminSession(email);
  redirect("/admin");
}

export async function logoutAdmin() {
  await endAdminSession();
  redirect("/");
}

export async function createGroup(_: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = formStr(formData, "name");
  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) fieldErrors.name = "Nhập tên nhóm (ít nhất 2 ký tự).";
  const slugBase = slugify(formStr(formData, "slug") || name);
  if (!slugBase) fieldErrors.slug = "Đường dẫn chỉ gồm chữ không dấu, số và dấu gạch ngang.";
  const pin = formStr(formData, "pin");
  const hostPin = formStr(formData, "hostPin");
  if (!isPin(pin)) fieldErrors.pin = "Mã nhóm gồm đúng 6 số.";
  if (!isPin(hostPin)) fieldErrors.hostPin = "Mã host gồm đúng 6 số.";
  if (isPin(pin) && pin === hostPin) fieldErrors.hostPin = "Mã host phải khác mã nhóm.";
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  let slug = slugBase;
  for (let i = 2; await findGroupBySlug(slug); i++) slug = `${slugBase}-${i}`;

  const db = await getDb();
  await db.insert(schema.groups).values({
    slug,
    name,
    pinHash: hashPin(pin),
    hostPinHash: hashPin(hostPin),
  });
  const group = await findGroupBySlug(slug);
  if (group) await logActivity(group.id, "Admin", "group.create", name);
  await flash("Đã tạo nhóm.");
  redirect("/admin");
}

const ADMIN_ONLY = "Chỉ admin làm được việc này. Hãy đăng nhập admin lại.";

/** Admin takes a group off the home page, or puts it back. Nothing else about the group changes. */
export async function setGroupHidden(_: ActionState, formData: FormData): Promise<ActionState> {
  if (!(await isAdmin())) return { error: ADMIN_ONLY };
  const group = await findGroupBySlug(formStr(formData, "slug"));
  if (!group) return { error: "Không tìm thấy nhóm." };
  const hidden = formStr(formData, "hidden") === "1";
  const db = await getDb();
  await db.update(schema.groups).set({ hidden }).where(eq(schema.groups.id, group.id));
  await logActivity(group.id, "Admin", hidden ? "group.hide" : "group.show");
  return { success: hidden ? `Đã ẩn ${group.name}.` : `Đã hiện lại ${group.name}.` };
}

/** Admin deletes a group and everything in it, for good. The name has to be typed: there is no way back. */
export async function deleteGroup(_: ActionState, formData: FormData): Promise<ActionState> {
  if (!(await isAdmin())) return { error: ADMIN_ONLY };
  const group = await findGroupBySlug(formStr(formData, "slug"));
  if (!group) return { error: "Không tìm thấy nhóm. Có thể nhóm đã được xoá." };
  if (!sameName(formStr(formData, "confirmName"), group.name)) return { fieldErrors: { confirmName: "Tên chưa khớp với tên nhóm." } };
  const db = await getDb();
  await db.transaction(async (tx) => {
    // Months first: an expense holds on to the member who paid it, so members cannot go before the expenses
    await tx.delete(schema.months).where(eq(schema.months.groupId, group.id));
    await tx.delete(schema.groups).where(eq(schema.groups.id, group.id));
  });
  return { success: `Đã xoá nhóm ${group.name}.` };
}

export async function updateGroupPins(_: ActionState, formData: FormData): Promise<ActionState> {
  const group = await findGroupBySlug(formStr(formData, "slug"));
  if (!group) return { error: "Không tìm thấy nhóm." };
  let viewer: Awaited<ReturnType<typeof requireManagerOfGroup>>["viewer"];
  try {
    ({ viewer } = await requireManagerOfGroup(group.id));
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Bạn không có quyền này." };
  }
  const pin = formStr(formData, "pin");
  const hostPin = formStr(formData, "hostPin");
  const update: Partial<typeof schema.groups.$inferInsert> = {};
  if (pin) {
    if (!isPin(pin)) return { fieldErrors: { pin: "Mã nhóm gồm đúng 6 số." } };
    update.pinHash = hashPin(pin);
  }
  if (hostPin) {
    if (!isPin(hostPin)) return { fieldErrors: { hostPin: "Mã host gồm đúng 6 số." } };
    update.hostPinHash = hashPin(hostPin);
  }
  if (!Object.keys(update).length) return { error: "Nhập mã mới để đổi." };
  if (pin && hostPin && pin === hostPin) return { fieldErrors: { hostPin: "Mã host phải khác mã nhóm." } };
  const db = await getDb();
  await db.update(schema.groups).set(update).where(eq(schema.groups.id, group.id));
  // Passes are bound to the codes: keep the device that just changed them signed in
  if (!viewer.admin) {
    if (update.pinHash) await grantGroupPass(group.id, update.pinHash);
    if (update.hostPinHash) await grantHostPass(group.id, update.hostPinHash);
  }
  await logActivity(group.id, actorName(viewer), "group.pin", [pin && "mã nhóm", hostPin && "mã host"].filter(Boolean).join(" và "));
  return { success: "Đã đổi mã." };
}

export async function createMonth(_: ActionState, formData: FormData): Promise<ActionState> {
  const group = await findGroupBySlug(formStr(formData, "slug"));
  if (!group) return { error: "Không tìm thấy nhóm." };
  let viewer: Awaited<ReturnType<typeof requireManagerOfGroup>>["viewer"];
  try {
    ({ viewer } = await requireManagerOfGroup(group.id));
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Bạn không có quyền này." };
  }
  const year = formInt(formData, "year");
  const month = formInt(formData, "month");
  if (!year || !month || month < 1 || month > 12) return { fieldErrors: { month: "Chọn tháng và năm hợp lệ." } };
  // The month's address needs a four-digit year
  if (year < 2000 || year > 2100) return { fieldErrors: { year: "Nhập đủ 4 số, ví dụ 2026." } };
  if (await findMonth(group.id, year, month)) return { error: "Tháng này đã có." };
  const courtFee = formMoney(formData, "courtFee");
  if (courtFee === null || courtFee < 0) return { fieldErrors: { courtFee: "Nhập giá sân hợp lệ, ví dụ 120k." } };
  const shortfallRaw = formStr(formData, "shortfallMode");
  const shortfallMode = ["host", "split", "none"].includes(shortfallRaw) ? shortfallRaw : "host";
  // Fees are chosen per session; the month only keeps a default for new sessions
  const maleFee = 40000;
  const femaleFee = 30000;
  const feeMode = "equal";
  const db = await getDb();
  const [row] = await db
    .insert(schema.months)
    .values({ groupId: group.id, year, month, maleFee, femaleFee, courtFeeDefault: courtFee, feeMode, shortfallMode })
    .returning({ id: schema.months.id });
  await logActivity(group.id, actorName(viewer), "month.create", ymLabel(year, month));
  return { success: row ? `Đã tạo tháng ${month}/${year}.` : undefined };
}

export async function setMonthLock(_: ActionState, formData: FormData): Promise<ActionState> {
  const monthId = formStr(formData, "monthId");
  const status = formStr(formData, "status") === "open" ? "open" : "settled";
  const db = await getDb();
  const [row] = await db.select().from(schema.months).where(eq(schema.months.id, monthId)).limit(1);
  if (!row) return { error: "Không tìm thấy tháng." };
  let viewer: Awaited<ReturnType<typeof requireManagerOfGroup>>["viewer"];
  try {
    ({ viewer } = await requireManagerOfGroup(row.groupId));
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Bạn không có quyền này." };
  }
  await db.update(schema.months).set({ status }).where(eq(schema.months.id, monthId));
  await logActivity(row.groupId, actorName(viewer), status === "settled" ? "month.lock" : "month.unlock", `${row.month}/${row.year}`);
  return { success: status === "settled" ? "Đã khoá tháng." : "Đã mở khoá tháng." };
}

export async function updateMonthSettings(_: ActionState, formData: FormData): Promise<ActionState> {
  const monthId = formStr(formData, "monthId");
  const db = await getDb();
  const [row] = await db.select().from(schema.months).where(eq(schema.months.id, monthId)).limit(1);
  if (!row) return { error: "Không tìm thấy tháng." };
  let viewer: Awaited<ReturnType<typeof requireManagerOfGroup>>["viewer"];
  try {
    ({ viewer } = await requireManagerOfGroup(row.groupId));
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Bạn không có quyền này." };
  }
  const courtFee = formMoney(formData, "courtFee");
  if (courtFee === null || courtFee < 0) return { fieldErrors: { courtFee: "Nhập giá sân hợp lệ, ví dụ 120k." } };
  // Only what the form sends is changed: the other settings decide how money is split
  await db
    .update(schema.months)
    .set({ courtFeeDefault: courtFee })
    .where(eq(schema.months.id, monthId));
  await logActivity(row.groupId, actorName(viewer), "month.settings", `${row.month}/${row.year}`);
  return { success: "Đã lưu cài đặt tháng." };
}
