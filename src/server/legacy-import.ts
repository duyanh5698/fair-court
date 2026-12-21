import "server-only";

import { and, eq } from "drizzle-orm";

import { getDb, schema } from "@/db";
import { logActivity } from "@/server/log";
import { parseLegacyWorkbook } from "@/lib/legacy-parse";

/**
 * Creates the month, members, sessions, attendance and purchases from the sheet.
 * The sheet has no host and no payer: they stay empty and the admin/host fills them in.
 */
export async function importLegacyWorkbook(groupId: string, buffer: Buffer) {
  const data = await parseLegacyWorkbook(buffer);
  const db = await getDb();
  const [existing] = await db
    .select()
    .from(schema.months)
    .where(and(eq(schema.months.groupId, groupId), eq(schema.months.year, data.year), eq(schema.months.month, data.month)))
    .limit(1);
  if (existing) throw new Error(`Đã có tháng ${data.month}/${data.year}. Xoá hoặc đổi tên tháng cũ trước khi nhập lại.`);

  const [monthRow] = await db
    .insert(schema.months)
    .values({
      groupId,
      year: data.year,
      month: data.month,
      maleFee: data.maleFee,
      femaleFee: data.femaleFee,
      courtFeeDefault: data.courtFee,
      feeMode: "fixed",
      shortfallMode: "host",
    })
    .returning();

  const groupMembers = await db.select().from(schema.members).where(eq(schema.members.groupId, groupId));
  const memberIds = new Map<string, string>();
  for (const m of data.members) {
    const found = groupMembers.find((g) => g.name.toLowerCase() === m.name.toLowerCase());
    if (found) {
      memberIds.set(m.name, found.id);
      continue;
    }
    const [created] = await db
      .insert(schema.members)
      .values({ groupId, name: m.name, gender: m.gender })
      .returning();
    memberIds.set(m.name, created.id);
  }

  const sessionIds: string[] = [];
  for (let i = 0; i < data.sessionDates.length; i++) {
    const attendees = data.members.filter((m) => m.attended.includes(i));
    const [session] = await db
      .insert(schema.sessions)
      .values({
        monthId: monthRow.id,
        playDate: data.sessionDates[i],
        courtFee: data.courtFee,
        splitMode: data.maleFee === data.femaleFee ? "equal" : "gender",
        maleFee: data.maleFee,
        femaleFee: data.femaleFee,
        status: attendees.length > 0 ? "played" : "planned",
      })
      .returning();
    sessionIds.push(session.id);
    if (attendees.length) {
      await db.insert(schema.attendances).values(
        attendees.map((m) => ({ sessionId: session.id, memberId: memberIds.get(m.name)! })),
      );
    }
  }

  for (const p of data.purchases) {
    await db.insert(schema.expenses).values({
      monthId: monthRow.id,
      sessionId: null,
      purchasedOn: p.date,
      title: "Mua cầu",
      category: "cau",
      quantity: p.quantity,
      unitPrice: p.unitPrice,
      amount: p.quantity * p.unitPrice,
      payerMemberId: null,
    });
  }

  await logActivity(groupId, "Import", "month.import", `tháng ${data.month}/${data.year}`);
  return {
    label: `tháng ${data.month}/${data.year}`,
    members: data.members.length,
    sessions: sessionIds.length,
    expenses: data.purchases.length,
  };
}
