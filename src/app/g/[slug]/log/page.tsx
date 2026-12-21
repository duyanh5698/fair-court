import { desc, eq } from "drizzle-orm";

import { getDb, schema } from "@/db";
import { Card, SectionTitle } from "@/components/fc/card";
import { requireGroupAccess } from "@/server/access";
import { dateTimeLabel } from "@/lib/dates";

export const metadata = { title: "Nhật ký" };

export default async function LogPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { group } = await requireGroupAccess(slug);
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.activityLogs)
    .where(eq(schema.activityLogs.groupId, group.id))
    .orderBy(desc(schema.activityLogs.createdAt))
    .limit(200);
  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm text-muted-foreground">{group.name}</p>
        <h1 className="font-heading text-3xl font-bold">Nhật ký</h1>
      </div>
      <Card>
        <SectionTitle>200 thao tác gần nhất</SectionTitle>
        {rows.length === 0 ? (
          <p className="text-muted-foreground">Chưa có thao tác nào.</p>
        ) : (
          <ul className="grid gap-2 text-sm">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap justify-between gap-2 border-b pb-2 last:border-0">
                <span>
                  <span className="font-semibold">{r.actorName}</span> · {r.action}
                  {r.detail ? <span className="text-muted-foreground"> · {r.detail}</span> : null}
                </span>
                <span className="text-xs text-muted-foreground">{dateTimeLabel(r.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
