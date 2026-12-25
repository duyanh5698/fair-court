import { desc, eq } from "drizzle-orm";
import { History } from "lucide-react";

import { getDb, schema } from "@/db";
import { Status } from "@/components/fc/badge";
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
        <SectionTitle icon={History}>200 thao tác gần nhất</SectionTitle>
        {rows.length === 0 ? (
          <p className="text-muted-foreground">Chưa có thao tác nào.</p>
        ) : (
          <RowList>
            {rows.map((r) => (
              <Row key={r.id} className="min-h-0 flex-col items-start gap-1.5 py-3.5 @5xl:flex-row @5xl:items-center @5xl:gap-6">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1 @5xl:w-72 @5xl:shrink-0">
                  <Status tone="brand" className="max-w-full wrap-anywhere">{r.actorName}</Status>
                  <span className="text-sm text-muted-foreground">{dateTimeLabel(r.createdAt)}</span>
                </span>
                <span className="min-w-0 wrap-anywhere">
                  <span className="inline-block font-semibold first-letter:uppercase">{logActionLabel(r.action)}</span>
                  {r.detail ? <span className="text-muted-foreground">: {logDetail(r.action, r.detail)}</span> : null}
                </span>
              </Row>
            ))}
          </RowList>
        )}
      </Card>
    </div>
  );
}
