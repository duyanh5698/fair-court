import "server-only";

import { getDb, schema } from "@/db";

/** Append a line to the group's activity log. Never stores QR images. */
export async function logActivity(groupId: string, actorName: string, action: string, detail?: string) {
  const db = await getDb();
  await db.insert(schema.activityLogs).values({ groupId, actorName, action, detail: detail ?? null });
}
