"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { getDb, schema } from "@/db";
import { hashPin, checkAdminCredentials, endAdminSession, requireAdmin, startAdminSession } from "@/server/auth";
import { findGroupBySlug, findMonth, listMembers } from "@/server/data";
import { logActivity } from "@/server/log";
import { flash } from "@/server/flash";
import { ACCENTS } from "@/lib/accents";
import type { ActionState } from "@/lib/action-state";
import { formInt, formMoney, formStr, isPin, ymLabel } from "@/lib/form";
import { slugify } from "@/lib/slug";
import { importLegacyWorkbook } from "@/server/legacy-import";

const GENDERS = ["nam", "nu"] as const;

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
  await requireAdmin();
  const group = await findGroupBySlug(formStr(formData, "slug"));
  if (!group) return { error: "Không tìm thấy nhóm." };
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

export async function addMember(_: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const group = await findGroupBySlug(formStr(formData, "slug"));
  if (!group) return { error: "Không tìm thấy nhóm." };
  const name = formStr(formData, "name");
  const gender = formStr(formData, "gender");
  const fieldErrors: Record<string, string> = {};
  if (name.length < 1) fieldErrors.name = "Nhập họ tên.";
  if (!GENDERS.includes(gender as (typeof GENDERS)[number])) fieldErrors.gender = "Chọn giới tính.";
  if (Object.keys(fieldErrors).length) return { fieldErrors };
  const existing = await listMembers(group.id);
  if (existing.some((m) => m.name.toLowerCase() === name.toLowerCase())) {
    return { fieldErrors: { name: "Đã có thành viên trùng tên. Thêm chữ phân biệt." } };
  }
  const db = await getDb();
  await db.insert(schema.members).values({ groupId: group.id, name, gender });
  await logActivity(group.id, "Admin", "member.add", name);
  return { success: `Đã thêm ${name}.` };
}

export async function updateMember(_: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const memberId = formStr(formData, "memberId");
  const slug = formStr(formData, "slug");
  const group = await findGroupBySlug(slug);
  if (!group) return { error: "Không tìm thấy nhóm." };
  const members = await listMembers(group.id);
  const member = members.find((m) => m.id === memberId);
  if (!member) return { error: "Không tìm thấy thành viên." };
  const name = formStr(formData, "name") || member.name;
  const gender = formStr(formData, "gender") || member.gender;
  if (!GENDERS.includes(gender as (typeof GENDERS)[number])) return { fieldErrors: { gender: "Chọn giới tính." } };
  if (members.some((m) => m.id !== memberId && m.name.toLowerCase() === name.toLowerCase())) {
    return { fieldErrors: { name: "Đã có thành viên trùng tên." } };
  }
  const active = formStr(formData, "active") !== "0";
  const db = await getDb();
  await db.update(schema.members).set({ name, gender, active }).where(eq(schema.members.id, memberId));
  await logActivity(group.id, "Admin", "member.update", name);
  return { success: "Đã lưu thành viên." };
}

export async function createMonth(_: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const group = await findGroupBySlug(formStr(formData, "slug"));
  if (!group) return { error: "Không tìm thấy nhóm." };
  const year = formInt(formData, "year");
  const month = formInt(formData, "month");
  if (!year || !month || month < 1 || month > 12) return { fieldErrors: { month: "Chọn tháng và năm hợp lệ." } };
  if (await findMonth(group.id, year, month)) return { error: "Tháng này đã có." };
  const maleFee = formMoney(formData, "maleFee");
  const femaleFee = formMoney(formData, "femaleFee");
  const courtFee = formMoney(formData, "courtFee");
  if (maleFee === null || femaleFee === null || courtFee === null) return { error: "Nhập đủ phí và giá sân." };
  const feeMode = formStr(formData, "feeMode") === "actual" ? "actual" : "fixed";
  const shortfallRaw = formStr(formData, "shortfallMode");
  const shortfallMode = ["host", "split", "none"].includes(shortfallRaw) ? shortfallRaw : "host";
  const db = await getDb();
  const [row] = await db
    .insert(schema.months)
    .values({ groupId: group.id, year, month, maleFee, femaleFee, courtFeeDefault: courtFee, feeMode, shortfallMode })
    .returning({ id: schema.months.id });
  await logActivity(group.id, "Admin", "month.create", ymLabel(year, month));
  return { success: row ? `Đã tạo tháng ${month}/${year}.` : undefined };
}

export async function importLegacyMonth(_: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const group = await findGroupBySlug(formStr(formData, "slug"));
  if (!group) return { error: "Không tìm thấy nhóm." };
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
  await requireAdmin();
  const monthId = formStr(formData, "monthId");
  const status = formStr(formData, "status") === "open" ? "open" : "settled";
  const db = await getDb();
  const [row] = await db.select().from(schema.months).where(eq(schema.months.id, monthId)).limit(1);
  if (!row) return { error: "Không tìm thấy tháng." };
  await db.update(schema.months).set({ status }).where(eq(schema.months.id, monthId));
  await logActivity(row.groupId, "Admin", status === "settled" ? "month.lock" : "month.unlock", `${row.month}/${row.year}`);
  return { success: status === "settled" ? "Đã khoá tháng." : "Đã mở khoá tháng." };
}

export async function updateMonthSettings(_: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const monthId = formStr(formData, "monthId");
  const db = await getDb();
  const [row] = await db.select().from(schema.months).where(eq(schema.months.id, monthId)).limit(1);
  if (!row) return { error: "Không tìm thấy tháng." };
  const maleFee = formMoney(formData, "maleFee");
  const femaleFee = formMoney(formData, "femaleFee");
  const courtFee = formMoney(formData, "courtFee");
  if (maleFee === null || femaleFee === null || courtFee === null) return { error: "Nhập đủ phí và giá sân." };
  const feeMode = formStr(formData, "feeMode") === "actual" ? "actual" : "fixed";
  const shortfallRaw = formStr(formData, "shortfallMode");
  const shortfallMode = ["host", "split", "none"].includes(shortfallRaw) ? shortfallRaw : "host";
  const hostMemberId = formStr(formData, "hostMemberId") || null;
  await db
    .update(schema.months)
    .set({ maleFee, femaleFee, courtFeeDefault: courtFee, feeMode, shortfallMode, hostMemberId })
    .where(eq(schema.months.id, monthId));
  await logActivity(row.groupId, "Admin", "month.settings", `${row.month}/${row.year}`);
  return { success: "Đã lưu cài đặt tháng." };
}
