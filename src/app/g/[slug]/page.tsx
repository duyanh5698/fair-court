import Link from "next/link";
import { ArrowRight, Eye, ShieldCheck } from "lucide-react";

import { Card, SectionTitle } from "@/components/fc/card";
import { Effect } from "@/components/animate-ui/primitives/effects/effect";
import { MoneyAmount } from "@/components/money-amount";
import { requireGroupAccess } from "@/server/access";
import { listMonths, loadMonth } from "@/server/data";
import { monthTitle, ymLabel } from "@/lib/form";
import { MonthCreateForm } from "@/components/fc/month-create-form";

const now = new Date();

export const metadata = { title: "Các tháng" };

export default async function GroupHome({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { group, viewer } = await requireGroupAccess(slug);
  const months = await listMonths(group.id);
  const rows = await Promise.all(months.map(async (m) => ({ m, ledger: (await loadMonth(group, m)).ledger })));

  return (
    <div className="grid gap-8">
      <header className="space-y-2">
        <p className="text-sm font-semibold text-muted-foreground">Fair Court</p>
        <h1 className="font-heading text-3xl font-bold tracking-tight md:text-4xl">{group.name}</h1>
      </header>

      {viewer.hostPass ? (
        <div className="flex items-center gap-3 rounded-[22px] bg-primary px-5 py-4 text-primary-foreground">
          <ShieldCheck className="size-6 shrink-0" aria-hidden />
          <p className="font-semibold">
            {viewer.admin ? "Bạn là admin: có thể làm mọi thứ." : "Bạn đang ở chế độ host: có thể ghi và sửa mọi thứ trên máy này."}
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border bg-card px-5 py-4">
          <div className="flex items-center gap-3">
            <Eye className="size-6 shrink-0 text-muted-foreground" aria-hidden />
            <p className="font-semibold">Bạn đang chỉ xem. Host mới được ghi buổi, khoản chi và tất toán.</p>
          </div>
          <Link href={`/g/${slug}/host`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground">
            Vào chế độ host
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      )}

      <section className="space-y-4">
        <SectionTitle
          aside={
            rows.length > 1 ? (
              <Link href={`/g/${slug}/tong-quan`} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
                So sánh các tháng
              </Link>
            ) : null
          }
        >
          Các tháng
        </SectionTitle>
        {rows.length === 0 ? (
          viewer.hostPass ? (
            <Card>
              <p className="font-heading text-xl font-bold">Chưa có tháng nào</p>
              <p className="mt-1 mb-5 text-sm text-muted-foreground">Tạo tháng đầu tiên để bắt đầu ghi buổi chơi và khoản chi.</p>
              <MonthCreateForm slug={slug} year={now.getFullYear()} month={now.getMonth() + 1} submitLabel="Tạo tháng này" />
            </Card>
          ) : (
            <Card>
              <p className="font-heading text-xl font-bold">Chưa có tháng nào</p>
              <p className="mt-1 text-sm text-muted-foreground">Host sẽ tạo tháng đầu tiên. Khi đó các tháng sẽ hiện ở đây.</p>
            </Card>
          )
        ) : (
          <ul className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
            {rows.map(({ m, ledger }, index) => (
              <li key={m.id}>
                <Effect inView fade slide={{ offset: 24 }} delay={(index % 2) * 90} className="h-full">
                  <Link
                    href={`/g/${slug}/m/${ymLabel(m.year, m.month)}`}
                    className="flex h-full flex-col gap-4 rounded-[26px] border bg-card p-5 transition-colors hover:bg-brand-soft md:p-6"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-heading text-xl font-bold">{monthTitle(m.year, m.month)}</p>
                      <span className={m.status === "settled" ? "rounded-full bg-positive-soft px-3 py-1 text-xs font-semibold text-positive" : "rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-primary"}>
                        {m.status === "settled" ? "Đã chốt" : "Đang mở"}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {ledger.totals.sessionsWithPlayers} buổi · {ledger.totals.lessons} lượt chơi · tổng chi <MoneyAmount amount={ledger.totals.totalCost} />
                    </p>
                    <div className="mt-auto flex items-end justify-between gap-3 border-t pt-4">
                      <span className="text-sm text-muted-foreground">Thu − Chi</span>
                      <MoneyAmount amount={ledger.totals.net} signed className="text-2xl font-bold" />
                    </div>
                  </Link>
                </Effect>
              </li>
            ))}
          </ul>
        )}
        {viewer.hostPass && rows.length > 0 ? (
          <details className="rounded-[26px] border bg-card p-5 md:p-6">
            <summary className="cursor-pointer font-heading text-lg font-bold">+ Tạo tháng mới</summary>
            <div className="mt-5">
              <MonthCreateForm slug={slug} year={now.getFullYear()} month={now.getMonth() + 1} />
            </div>
          </details>
        ) : null}
      </section>
    </div>
  );
}
