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
      <PageHeader context={monthTitle(ctx.month.year, ctx.month.month)} title="Tiền từng buổi" tabs={<MonthTabs />} />

      {days.length === 0 ? (
        <Card className="grid justify-items-start gap-4">
          <p className="text-muted-foreground">Chưa có buổi nào được điểm danh nên chưa có số liệu.</p>
          <Button asChild size="touch"><Link href={`/g/${slug}/m/${ym}/sessions`}>Xem các buổi</Link></Button>
        </Card>
      ) : (
        <>
        {/* Phones and tablets: one card per session instead of a table that scrolls sideways */}
        <ul className="grid grid-cols-1 gap-3 @xl:grid-cols-2 @4xl:hidden">
          {[...days].reverse().map((d) => {
            const s = sessionById.get(d.sessionId)!;
            return (
              <li key={d.sessionId}>
                <Link href={`/g/${slug}/s/${d.sessionId}`} className="group grid h-full grid-cols-1 content-between gap-3 rounded-3xl bg-card p-5 text-sm shadow-card transition-colors hover:bg-tile focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                  <div>
                    <p className="text-lg tracking-tight wrap-anywhere">
                      {sessionWhen(s)}
                      {s.courtName ? <span className="text-muted-foreground"> · {s.courtName}</span> : null}
                    </p>
                    <p>{perPersonLabel(s, d)}</p>
                  </div>
                  <dl className="flex flex-wrap justify-between gap-x-4 gap-y-2 rounded-2xl bg-tile px-4 py-3 transition-colors group-hover:bg-card">
                    <div><dt className="text-muted-foreground">Số người</dt><dd className="font-medium">{d.attendeeCount}</dd></div>
                    <div><dt className="text-muted-foreground">Tổng chi</dt><dd className="font-medium whitespace-nowrap">{formatVND(d.dayCost)}</dd></div>
                    <div>
                      <dt className="text-muted-foreground">Thu được</dt>
                      <dd className="font-medium whitespace-nowrap">{formatVND(d.feeIncome)}</dd>
                      {d.feeIncome < d.dayCost ? <dd className="text-xs text-negative">thiếu {formatVND(d.dayCost - d.feeIncome)}</dd> : null}
                    </div>
                  </dl>
                </Link>
              </li>
            );
          })}
          <li className="flex flex-wrap justify-between gap-x-4 gap-y-1 rounded-3xl bg-brand-soft p-5 text-sm font-medium @xl:col-span-2">
            <span>Cả tháng ({totals.sessionsWithPlayers} buổi)</span>
            <span>Thu − Chi: <MoneyAmount amount={totals.net} signed /></span>
          </li>
        </ul>
        {/* "clip" rounds the corners without making a scroll box, so the header row can stick to the page */}
        <Card className="hidden @4xl:block">
          <div className="overflow-clip rounded-2xl">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground [&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-card [&_th]:font-normal">
                <tr>
                  <th className="px-3 py-3">Buổi</th>
                  <th className="px-3 py-3 text-right">Số người</th>
                  <th className="px-3 py-3 text-right">Tổng chi buổi</th>
                  <th className="px-3 py-3 text-right">Mỗi người phải đóng</th>
                  <th className="px-3 py-3 text-right">Thu được</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {[...days].reverse().map((d) => {
                  const s = sessionById.get(d.sessionId)!;
                  return (
                    <tr key={d.sessionId} className="transition-colors hover:bg-tile">
                      <td className="px-3 py-3.5">
                        <Link href={`/g/${slug}/s/${d.sessionId}`} className="rounded-sm font-medium whitespace-nowrap underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                          {sessionWhen(s)}
                        </Link>
                        {s.courtName ? <span className="block text-xs wrap-anywhere text-muted-foreground">{s.courtName}</span> : null}
                      </td>
                      <td className="px-3 py-3.5 text-right whitespace-nowrap">{d.attendeeCount} <span className="text-xs text-muted-foreground">({d.males} nam · {d.females} nữ)</span></td>
                      <td className="px-3 py-3.5 text-right font-medium whitespace-nowrap">{formatVND(d.dayCost)}</td>
                      <td className="px-3 py-3.5 text-right">{perPersonLabel(s, d)}</td>
                      <td className="px-3 py-3.5 text-right whitespace-nowrap">
                        {formatVND(d.feeIncome)}
                        {d.feeIncome < d.dayCost ? <span className="block text-xs text-negative">thiếu {formatVND(d.dayCost - d.feeIncome)}</span> : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-brand-soft font-medium">
                <tr>
                  <td className="px-3 py-4">Cả tháng ({totals.sessionsWithPlayers} buổi)</td>
                  <td className="px-3 py-4 text-right">{totals.lessons}</td>
                  <td className="px-3 py-4 text-right whitespace-nowrap">{formatVND(totals.totalCost)}</td>
                  <td />
                  <td className="px-3 py-4 text-right whitespace-nowrap">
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
