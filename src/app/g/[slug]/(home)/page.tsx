import Link from "next/link";
import { ArrowRight, Eye, ShieldCheck } from "lucide-react";

import { MonthStatusBadge } from "@/components/fc/badge";
import { Card, SectionTitle } from "@/components/fc/card";
import { Effect } from "@/components/animate-ui/primitives/effects/effect";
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
    <div className="grid grid-cols-1 gap-8">
      <PageHeader title={group.name} />

      {viewer.hostPass ? (
        <div className="flex items-center gap-3 rounded-full bg-brand-soft px-6 py-3.5 text-accent-foreground max-sm:rounded-3xl">
          <ShieldCheck className="size-5 shrink-0" aria-hidden />
          <p className="text-sm">
            {viewer.admin ? "Bạn là admin: có thể làm mọi thứ." : "Bạn đang ở chế độ host: có thể ghi và sửa mọi thứ trên máy này."}
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-card px-5 py-4 shadow-card sm:pl-7">
          <div className="flex items-center gap-3">
            <Eye className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            <p className="text-sm">Bạn đang chỉ xem. Host mới được ghi buổi và khoản chi.</p>
          </div>
          <Button asChild size="touch">
            <Link href={`/g/${slug}/host`}>
              Vào chế độ host
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      )}

      <section className="space-y-4">
        <SectionTitle aside={rows.length > 0 ? createMonth : null}>Các tháng</SectionTitle>
        {rows.length === 0 ? (
          viewer.hostPass ? (
            <Card>
              <p className="text-xl tracking-tight">Chưa có tháng nào</p>
              <p className="mt-1 mb-5 text-sm text-muted-foreground">Tạo tháng đầu tiên để bắt đầu ghi buổi chơi và khoản chi.</p>
              {createMonth}
            </Card>
          ) : (
            <Card>
              <p className="text-xl tracking-tight">Chưa có tháng nào</p>
              <p className="mt-1 text-sm text-muted-foreground">Host sẽ tạo tháng đầu tiên. Khi đó các tháng sẽ hiện ở đây.</p>
            </Card>
          )
        ) : (
          <ul className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
            {rows.map(({ m, ledger }, index) => (
              <li key={m.id}>
                <Effect inView slide={{ offset: 24 }} delay={(index % 2) * 90} className="h-full">
                  <Link
                    href={`/g/${slug}/m/${ymLabel(m.year, m.month)}`}
                    className="flex h-full flex-col gap-4 rounded-3xl bg-card p-5 shadow-card transition-colors hover:bg-tile focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:p-7"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xl tracking-tight">{monthTitle(m.year, m.month)}</p>
                      <MonthStatusBadge status={m.status} />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {ledger.totals.sessionsWithPlayers} buổi · {ledger.totals.lessons} lượt chơi · tổng chi <MoneyAmount amount={ledger.totals.totalCost} />
                    </p>
                    <div className="mt-auto flex items-end justify-between gap-3 pt-6">
                      <span className="text-sm text-muted-foreground">Thu − Chi</span>
                      <MoneyAmount amount={ledger.totals.net} signed className="text-3xl tracking-[-0.03em]" />
                    </div>
                  </Link>
                </Effect>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
