import Link from "next/link";

import { Card } from "@/components/fc/card";
import { MoneyAmount } from "@/components/money-amount";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { MonthTabs } from "@/features/fc/month-tabs";
import { monthTitle } from "@/lib/form";
import { formatVND } from "@/lib/money";
import { perPersonLabel, sessionWhen } from "@/lib/fc-format";
import { loadMonthPage } from "@/server/month-page";

export const metadata = { title: "Tiền từng buổi" };

/** How much each person pays for one session, and how much the session costs. */
export default async function SessionMoneyPage({ params }: { params: Promise<{ slug: string; ym: string }> }) {
  const { slug, ym } = await params;
  const { ctx } = await loadMonthPage(slug, ym);
  const { days, totals } = ctx.ledger;
  const sessionById = new Map(ctx.sessions.map((s) => [s.id, s]));
  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader context={`${ctx.group.name} · ${monthTitle(ctx.month.year, ctx.month.month)}`} title="Tiền từng buổi" tabs={<MonthTabs />} />

      {days.length === 0 ? (
        <Card className="grid justify-items-start gap-4">
          <p className="text-muted-foreground">Chưa có buổi nào được điểm danh nên chưa có số liệu.</p>
          <Button asChild size="touch"><Link href={`/g/${slug}/m/${ym}/sessions`}>Xem các buổi</Link></Button>
        </Card>
      ) : (
        <>
        {/* Phones: one card per session instead of a table that scrolls sideways */}
        <ul className="grid grid-cols-1 gap-3 @2xl:hidden">
          {[...days].reverse().map((d) => {
            const s = sessionById.get(d.sessionId)!;
            return (
              <li key={d.sessionId}>
                <Link href={`/g/${slug}/s/${d.sessionId}`} className="tabular grid grid-cols-1 gap-3 rounded-2xl bg-card p-4 text-sm transition-colors hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none dark:border">
                  <div>
                    <p className="text-lg font-bold wrap-anywhere">
                      {sessionWhen(s)}
                      {s.courtName ? <span className="font-normal text-muted-foreground"> · {s.courtName}</span> : null}
                    </p>
                    <p className="font-semibold">{perPersonLabel(s, d)}</p>
                  </div>
                  <dl className="grid grid-cols-3 gap-2 border-t pt-3">
                    <div><dt className="text-muted-foreground">Số người</dt><dd className="font-semibold">{d.attendeeCount}</dd></div>
                    <div><dt className="text-muted-foreground">Tổng chi</dt><dd className="font-semibold">{formatVND(d.dayCost)}</dd></div>
                    <div>
                      <dt className="text-muted-foreground">Thu được</dt>
                      <dd className="font-semibold">{formatVND(d.feeIncome)}</dd>
                      {d.feeIncome < d.dayCost ? <dd className="text-xs text-negative">thiếu {formatVND(d.dayCost - d.feeIncome)}</dd> : null}
                    </div>
                  </dl>
                </Link>
              </li>
            );
          })}
          <li className="tabular flex flex-wrap justify-between gap-x-4 gap-y-1 rounded-2xl bg-brand-soft p-4 text-sm font-semibold">
            <span>Cả tháng ({totals.sessionsWithPlayers} buổi)</span>
            <span>Thu − Chi: <MoneyAmount amount={totals.net} signed /></span>
          </li>
        </ul>
        <Card className="hidden p-0 sm:p-0 @2xl:block">
          <div tabIndex={0} role="region" aria-label="Tiền từng buổi" className="overflow-x-auto focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-semibold">Buổi</th>
                  <th className="px-3 py-3 text-right font-semibold">Số người</th>
                  <th className="px-3 py-3 text-right font-semibold">Tổng chi buổi</th>
                  <th className="px-3 py-3 text-right font-semibold">Mỗi người phải đóng</th>
                  <th className="px-3 py-3 text-right font-semibold">Thu được</th>
                </tr>
              </thead>
              <tbody>
                {[...days].reverse().map((d) => {
                  const s = sessionById.get(d.sessionId)!;
                  return (
                    <tr key={d.sessionId} className="border-t hover:bg-brand-soft">
                      <td className="px-5 py-4">
                        <Link href={`/g/${slug}/s/${d.sessionId}`} className="font-semibold underline-offset-4 hover:underline">
                          {sessionWhen(s)}
                        </Link>
                        {s.courtName ? <span className="block text-xs text-muted-foreground">{s.courtName}</span> : null}
                      </td>
                      <td className="px-3 py-4 text-right">{d.attendeeCount} <span className="text-xs text-muted-foreground">({d.males} nam · {d.females} nữ)</span></td>
                      <td className="px-3 py-4 text-right font-semibold">{formatVND(d.dayCost)}</td>
                      <td className="px-3 py-4 text-right">{perPersonLabel(s, d)}</td>
                      <td className="px-3 py-4 text-right">
                        {formatVND(d.feeIncome)}
                        {d.feeIncome < d.dayCost ? <span className="block text-xs text-negative">thiếu {formatVND(d.dayCost - d.feeIncome)}</span> : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="border-t-2 font-semibold">
                <tr>
                  <td className="px-5 py-4">Cả tháng ({totals.sessionsWithPlayers} buổi)</td>
                  <td className="px-3 py-4 text-right">{totals.lessons}</td>
                  <td className="px-3 py-4 text-right">{formatVND(totals.totalCost)}</td>
                  <td />
                  <td className="px-3 py-4 text-right">
                    {formatVND(totals.totalFee)}
                    <span className="block text-xs"><MoneyAmount amount={totals.net} signed /></span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Card>
        </>
      )}
    </div>
  );
}
