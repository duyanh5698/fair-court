import { desc, eq } from "drizzle-orm";

import { getDb, schema } from "@/db";
import { Card, SectionTitle } from "@/components/fc/card";
import { Row, RowList } from "@/components/fc/row-list";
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
      <PageHeader title="Nhật ký" />
      <Card>
        <SectionTitle>200 thao tác gần nhất</SectionTitle>
        {rows.length === 0 ? (
          <p className="text-muted-foreground">Chưa có thao tác nào.</p>
        ) : (
          <RowList className="text-sm">
            {rows.map((r) => (
              <Row key={r.id} className="min-h-0 flex-col items-start gap-x-6 gap-y-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between">
                <span className="min-w-0 wrap-anywhere">
                  <span className="font-medium">{r.actorName}</span> {logActionLabel(r.action)}
                  {r.detail ? <span className="text-muted-foreground">: {logDetail(r.action, r.detail)}</span> : null}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">{dateTimeLabel(r.createdAt)}</span>
              </Row>
            ))}
          </RowList>
        )}
      </Card>
    </div>
  );
}
