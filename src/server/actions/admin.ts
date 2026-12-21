"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { getDb, schema } from "@/db";
import { hashPin, checkAdminCredentials, endAdminSession, requireAdmin, startAdminSession } from "@/server/auth";
import { requireManagerOfGroup } from "@/server/access";
import { findGroupBySlug, findMonth } from "@/server/data";
import { logActivity } from "@/server/log";
import { flash } from "@/server/flash";
import { ACCENTS } from "@/lib/accents";
import type { ActionState } from "@/lib/action-state";
import { formInt, formMoney, formStr, isPin, ymLabel } from "@/lib/form";
import { slugify } from "@/lib/slug";
import { importLegacyWorkbook } from "@/server/legacy-import";


export async function loginAdmin(_: ActionState, formData: FormData): Promise<ActionState> {
  const email = formStr(formData, "email");
  const password = formStr(formData, "password");
  if (!checkAdminCredentials(email, password)) return { error: "Email hoặc mật khẩu không đúng." };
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
  const maleFee = formMoney(formData, "maleFee");
  const femaleFee = formMoney(formData, "femaleFee");
  const courtFee = formMoney(formData, "courtFee");
  if (maleFee === null || maleFee < 0) fieldErrors.maleFee = "Nhập phí nam hợp lệ.";
  if (femaleFee === null || femaleFee < 0) fieldErrors.femaleFee = "Nhập phí nữ hợp lệ.";
  if (courtFee === null || courtFee < 0) fieldErrors.courtFee = "Nhập giá sân hợp lệ.";
  const pin = formStr(formData, "pin");
  const hostPin = formStr(formData, "hostPin");
  if (!isPin(pin)) fieldErrors.pin = "Mã nhóm gồm đúng 6 số.";
  if (!isPin(hostPin)) fieldErrors.hostPin = "Mã host gồm đúng 6 số.";
  if (isPin(pin) && pin === hostPin) fieldErrors.hostPin = "Mã host phải khác mã nhóm.";
  const accent = formStr(formData, "accent") || "green";
  if (!ACCENTS.some((a) => a.id === accent)) fieldErrors.accent = "Chọn màu có sẵn.";
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  let slug = slugBase;
  for (let i = 2; await findGroupBySlug(slug); i++) slug = `${slugBase}-${i}`;

  const db = await getDb();
  await db.insert(schema.groups).values({
    slug,
    name,
    accent,
    pinHash: hashPin(pin),
    hostPinHash: hashPin(hostPin),
  });
  const group = await findGroupBySlug(slug);
  if (group) await logActivity(group.id, "Admin", "group.create", name);
  await flash("Đã tạo nhóm.");
  redirect(`/admin/g/${slug}`);
}

export async function updateGroupPins(_: ActionState, formData: FormData): Promise<ActionState> {
  const group = await findGroupBySlug(formStr(formData, "slug"));
  if (!group) return { error: "Không tìm thấy nhóm." };
  try {
    await requireManagerOfGroup(group.id);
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
  await logActivity(group.id, "Admin", "group.pin", pin ? "đổi mã nhóm" : "đổi mã host");
  return { success: "Đã đổi mã." };
}

export async function createMonth(_: ActionState, formData: FormData): Promise<ActionState> {
  const group = await findGroupBySlug(formStr(formData, "slug"));
  if (!group) return { error: "Không tìm thấy nhóm." };
  try {
    await requireManagerOfGroup(group.id);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Bạn không có quyền này." };
  }
  const year = formInt(formData, "year");
  const month = formInt(formData, "month");
  if (!year || !month || month < 1 || month > 12) return { fieldErrors: { month: "Chọn tháng và năm hợp lệ." } };
  if (await findMonth(group.id, year, month)) return { error: "Tháng này đã có." };
  const courtFee = formMoney(formData, "courtFee");
  if (courtFee === null || courtFee < 0) return { error: "Nhập giá sân mặc định." };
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
  await logActivity(group.id, "Admin", "month.create", ymLabel(year, month));
  return { success: row ? `Đã tạo tháng ${month}/${year}.` : undefined };
}

export async function importLegacyMonth(_: ActionState, formData: FormData): Promise<ActionState> {
  const group = await findGroupBySlug(formStr(formData, "slug"));
  if (!group) return { error: "Không tìm thấy nhóm." };
  try {
    await requireManagerOfGroup(group.id);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Bạn không có quyền này." };
  }
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Chọn file .xlsx của tháng cần nhập." };
  try {
    const result = await importLegacyWorkbook(group.id, Buffer.from(await file.arrayBuffer()));
    await logActivity(group.id, "Admin", "import.legacy", `${result.label}: ${result.sessions} buổi, ${result.members} người`);
    return { success: `Đã nhập ${result.label}: ${result.members} người, ${result.sessions} buổi, ${result.expenses} khoản chi.` };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Không đọc được file." };
  }
}

export async function setMonthLock(_: ActionState, formData: FormData): Promise<ActionState> {
  const monthId = formStr(formData, "monthId");
  const status = formStr(formData, "status") === "open" ? "open" : "settled";
  const db = await getDb();
  const [row] = await db.select().from(schema.months).where(eq(schema.months.id, monthId)).limit(1);
  if (!row) return { error: "Không tìm thấy tháng." };
  try {
    await requireManagerOfGroup(row.groupId);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Bạn không có quyền này." };
  }
  await db.update(schema.months).set({ status }).where(eq(schema.months.id, monthId));
  await logActivity(row.groupId, "Admin", status === "settled" ? "month.lock" : "month.unlock", `${row.month}/${row.year}`);
  return { success: status === "settled" ? "Đã khoá tháng." : "Đã mở khoá tháng." };
}

export async function updateMonthSettings(_: ActionState, formData: FormData): Promise<ActionState> {
  const monthId = formStr(formData, "monthId");
  const db = await getDb();
  const [row] = await db.select().from(schema.months).where(eq(schema.months.id, monthId)).limit(1);
  if (!row) return { error: "Không tìm thấy tháng." };
  try {
    await requireManagerOfGroup(row.groupId);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Bạn không có quyền này." };
  }
  const courtFee = formMoney(formData, "courtFee");
  if (courtFee === null || courtFee < 0) return { error: "Nhập giá sân mặc định." };
  const shortfallRaw = formStr(formData, "shortfallMode");
  const shortfallMode = ["host", "split", "none"].includes(shortfallRaw) ? shortfallRaw : "host";
  const hostMemberId = formStr(formData, "hostMemberId") || null;
  await db
    .update(schema.months)
    .set({ courtFeeDefault: courtFee, shortfallMode, hostMemberId })
    .where(eq(schema.months.id, monthId));
  await logActivity(row.groupId, "Admin", "month.settings", `${row.month}/${row.year}`);
  return { success: "Đã lưu cài đặt tháng." };
}
