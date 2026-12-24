import Link from "next/link";
import { ChevronRight, Eye, ShieldCheck } from "lucide-react";

import { MonthStatusBadge } from "@/components/fc/badge";
import { Card, SectionTitle } from "@/components/fc/card";
import { Notice } from "@/components/fc/notice";
import { MoneyAmount } from "@/components/money-amount";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { requireGroupAccess } from "@/server/access";
import { listMonths, loadMonth } from "@/server/data";
import { todayInVietnam } from "@/lib/dates";
import { monthTitle, ymLabel } from "@/lib/form";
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

  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader title={group.name} />

      {viewer.hostPass ? (
        <Notice tone="brand" icon={ShieldCheck}>
          <p>{viewer.admin ? "Bạn là admin: có thể làm mọi thứ." : "Bạn đang ở chế độ host: có thể ghi và sửa mọi thứ trên máy này."}</p>
        </Notice>
      ) : (
        <Notice
          icon={Eye}
          action={
            <Button asChild size="sm">
              <Link href={`/g/${slug}/host`}>Vào chế độ host</Link>
            </Button>
          }
        >
          <p>Bạn đang chỉ xem. Host mới được ghi buổi và khoản chi.</p>
        </Notice>
      )}

      <section>
        <SectionTitle aside={rows.length > 0 ? createMonth : null}>Các tháng</SectionTitle>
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
          <Card className="overflow-hidden p-0 sm:p-0">
            <ul className="grid grid-cols-1 divide-y">
              {rows.map(({ m, ledger }) => (
                <li key={m.id}>
                  <Link
                    href={`/g/${slug}/m/${ymLabel(m.year, m.month)}`}
                    className="group flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-5 transition-colors hover:bg-tile focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset sm:px-6"
                  >
                    <div className="min-w-0 flex-1 basis-56">
                      <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span className="fc-title text-xl">{monthTitle(m.year, m.month)}</span>
                        <MonthStatusBadge status={m.status} />
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {ledger.totals.sessionsWithPlayers} buổi, {ledger.totals.lessons} lượt chơi, tổng chi <MoneyAmount amount={ledger.totals.totalCost} />
                      </p>
                    </div>
                    <div className="flex items-center gap-3 max-sm:w-full">
                      <p className="flex flex-1 items-baseline justify-between gap-3 leading-tight sm:block sm:text-right">
                        <span className="block text-sm text-muted-foreground">Thu − Chi</span>
                        <MoneyAmount amount={ledger.totals.net} signed className="fc-numeral text-2xl" />
                      </p>
                      <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 max-sm:hidden" aria-hidden />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>
    </div>
  );
}
