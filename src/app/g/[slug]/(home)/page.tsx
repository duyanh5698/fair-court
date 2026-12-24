import Link from "next/link";
import { ArrowRight, CalendarDays, Eye, ShieldCheck } from "lucide-react";

import { MonthStatusBadge, Status } from "@/components/fc/badge";
import { Card, SectionTitle } from "@/components/fc/card";
import { Notice } from "@/components/fc/notice";
import { StatCard, SubStat } from "@/components/fc/stat-card";
import { MoneyAmount } from "@/components/money-amount";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { requireGroupAccess } from "@/server/access";
import { listMonths, loadMonth } from "@/server/data";
import { todayInVietnam } from "@/lib/dates";
import { monthTitle, ymLabel } from "@/lib/form";
import { formatVND } from "@/lib/money";
import { CreateMonthDialog } from "@/features/fc/create-month-dialog";
import { MonthCreateForm } from "@/components/fc/month-create-form";

export const metadata = { title: "Các tháng" };

export default async function GroupHome({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { group, viewer } = await requireGroupAccess(slug);
  const months = await listMonths(group.id);
  const [thisYear, thisMonth] = todayInVietnam().split("-").map(Number);
  const createMonth = viewer.hostPass ? (
    <CreateMonthDialog>
      <MonthCreateForm slug={slug} year={thisYear} month={thisMonth} />
    </CreateMonthDialog>
  ) : null;
  const rows = await Promise.all(months.map(async (m) => ({ m, ledger: (await loadMonth(group, m)).ledger })));
  const open = months.filter((m) => m.status !== "settled").length;

  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader
        title={group.name}
        tag={<Status tone={viewer.hostPass ? "brand" : "neutral"}>{viewer.admin ? "Admin" : viewer.hostPass ? "Chế độ host" : "Chỉ xem"}</Status>}
        description={months.length ? `${months.length} tháng đã ghi, ${open} tháng đang mở` : undefined}
      />

      {viewer.hostPass ? (
        <Notice tone="brand" icon={ShieldCheck}>
          <p>{viewer.admin ? "Bạn là admin: có thể làm mọi thứ." : "Bạn đang ở chế độ host: có thể ghi và sửa mọi thứ trên máy này."}</p>
        </Notice>
      ) : (
        <Notice
          icon={Eye}
          action={
            <Button asChild variant="outline" size="sm">
              <Link href={`/g/${slug}/host`}>
                Vào chế độ host
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          }
        >
          <p>Bạn đang chỉ xem. Host mới được ghi buổi và khoản chi.</p>
        </Notice>
      )}

      <section>
        <SectionTitle icon={CalendarDays} aside={rows.length > 0 ? createMonth : null}>
          Các tháng
        </SectionTitle>
        {rows.length === 0 ? (
          viewer.hostPass ? (
            <Card>
              <p className="fc-title text-lg">Chưa có tháng nào</p>
              <p className="mt-1 mb-5 text-sm text-muted-foreground">Tạo tháng đầu tiên để bắt đầu ghi buổi chơi và khoản chi.</p>
              {createMonth}
            </Card>
          ) : (
            <Card>
              <p className="fc-title text-lg">Chưa có tháng nào</p>
              <p className="mt-1 text-sm text-muted-foreground">Host sẽ tạo tháng đầu tiên. Khi đó các tháng sẽ hiện ở đây.</p>
            </Card>
          )
        ) : (
          <ul className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
            {rows.map(({ m, ledger }) => {
              const locked = m.status === "settled";
              return (
                <li key={m.id}>
                  <StatCard
                    href={`/g/${slug}/m/${ymLabel(m.year, m.month)}`}
                    tone={locked ? "neutral" : "brand"}
                    icon={CalendarDays}
                    label={<MonthStatusBadge status={m.status} />}
                    value={monthTitle(m.year, m.month)}
                    alert={!locked && ledger.totals.net < 0}
                    className="h-full"
                  >
                    <SubStat label="Buổi">{ledger.totals.sessionsWithPlayers}</SubStat>
                    <SubStat label="Lượt chơi">{ledger.totals.lessons}</SubStat>
                    <SubStat label="Tổng chi">{formatVND(ledger.totals.totalCost)}</SubStat>
                    <SubStat label="Thu − Chi">
                      <MoneyAmount amount={ledger.totals.net} signed />
                    </SubStat>
                  </StatCard>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
