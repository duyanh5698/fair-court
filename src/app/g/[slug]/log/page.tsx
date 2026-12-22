import { desc, eq } from "drizzle-orm";

import { getDb, schema } from "@/db";
import { Card, SectionTitle } from "@/components/fc/card";
import { PageHeader } from "@/components/page-header";
import { requireGroupAccess } from "@/server/access";
import { logActionLabel, logDetail } from "@/lib/log-text";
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
    <div className="grid grid-cols-1 gap-6">
      <PageHeader context={group.name} title="Nhật ký" />
      <Card>
        <SectionTitle>200 thao tác gần nhất</SectionTitle>
        {rows.length === 0 ? (
          <p className="text-muted-foreground">Chưa có thao tác nào.</p>
        ) : (
          <ul className="grid grid-cols-1 gap-2 text-sm">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-col gap-x-4 gap-y-0.5 sm:flex-row sm:justify-between border-b pb-2 last:border-0">
                <span>
                  <span className="font-semibold">{r.actorName}</span> {logActionLabel(r.action)}
                  {r.detail ? <span className="text-muted-foreground">: {logDetail(r.action, r.detail)}</span> : null}
                </span>
                <span className="tabular shrink-0 text-xs text-muted-foreground">{dateTimeLabel(r.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
