import Link from "next/link";
import { AlertTriangle, Check } from "lucide-react";

import { AnimatedMoney } from "@/components/animated-money";
import { MonthStatusBadge, Status } from "@/components/fc/badge";
import { Bill, BillRow } from "@/components/fc/bill";
import { Card, SectionTitle } from "@/components/fc/card";
import { Notice } from "@/components/fc/notice";
import { ExpandableTable } from "@/features/fc/expandable-table";
import { MonthTabs } from "@/features/fc/month-tabs";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { MoneyAmount } from "@/components/money-amount";
import { formatVND } from "@/lib/money";
import { monthTitle } from "@/lib/form";
import { weekdayDate } from "@/lib/fc-format";
import { loadMonthPage } from "@/server/month-page";

export const metadata = { title: "Tổng quan tháng" };

/**
 * The month as a bill. The answer first (did the money collected cover what was spent),
 * then the lines it adds up from.
 */
function MonthBill({ totals }: { totals: { net: number; totalFee: number; totalCost: number; courtCost: number; sessionsWithPlayers: number; lessons: number } }) {
  const short = totals.net < 0;
  return (
    <Card className="grid grid-cols-1 gap-x-10 gap-y-6 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @3xl:p-8">
      <div className="flex flex-col justify-between gap-5">
        <h2 className="fc-title text-lg">Thu − Chi</h2>
        <div>
          <p className="fc-numeral text-[clamp(2rem,11cqi,3.25rem)] leading-none">
            <AnimatedMoney amount={totals.net} signed />
          </p>
          <Status tone={short ? "negative" : "positive"} className="mt-3">
            {short ? "Thu chưa đủ chi" : "Thu đủ hoặc dư tiền"}
          </Status>
        </div>
      </div>
      <Bill className="content-center border-t pt-5 @3xl:border-t-0 @3xl:border-l @3xl:pt-0 @3xl:pl-10">
        <BillRow label="Tổng thu (phí)">
          <AnimatedMoney amount={totals.totalFee} />
        </BillRow>
        <BillRow label="Tổng chi">
          <AnimatedMoney amount={totals.totalCost} />
        </BillRow>
        <BillRow sub label="Sân">
          <MoneyAmount amount={totals.courtCost} />
        </BillRow>
        <BillRow sub label="Khoản khác">
          <MoneyAmount amount={totals.totalCost - totals.courtCost} />
        </BillRow>
        <BillRow label="Buổi có người chơi" className="mt-1 border-t pt-3">
          {totals.sessionsWithPlayers}
        </BillRow>
        <BillRow label="Lượt tham gia">{totals.lessons}</BillRow>
      </Bill>
    </Card>
  );
}

/** Month overview: the totals for the month, and what each person paid, owes and balances. */
export default async function MonthOverview({ params }: { params: Promise<{ slug: string; ym: string }> }) {
  const { slug, ym } = await params;
  const { ctx } = await loadMonthPage(slug, ym);
  const { totals, members } = ctx.ledger;
  const ledgerMember = (id: string) => members.find((m) => m.memberId === id);
  const nameOf = (id: string) => ctx.memberById.get(id)?.name ?? "";
  // Sessions that have players, in date order (same set the money is calculated on)
  const attendanceDays = ctx.ledger.days.map((d) => {
    const s = ctx.sessions.find((x) => x.id === d.sessionId)!;
    return { sessionId: d.sessionId, playDate: s.playDate, timeLabel: s.timeLabel, courtName: s.courtName, attendeeCount: d.attendeeCount, attendees: new Set(s.attendeeIds) };
  });
  const statRows = members
    .filter((m) => attendanceDays.some((d) => d.attendees.has(m.memberId)))
    .map((m) => {
      const attended = new Set(attendanceDays.filter((d) => d.attendees.has(m.memberId)).map((d) => d.sessionId));
      const row = ledgerMember(m.memberId);
      return {
        id: m.memberId,
        name: nameOf(m.memberId),
        gender: ctx.memberById.get(m.memberId)?.gender === "nam" ? "Nam" : "Nữ",
        attended,
        count: attended.size,
        owed: row?.owed ?? 0,
      };
    })
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "vi"));
  const totalSessionsJoined = statRows.reduce((sum, r) => sum + r.count, 0);
  const totalOwed = statRows.reduce((sum, r) => sum + r.owed, 0);
  const warnings: string[] = [];
  if (ctx.sessions.some((s) => s.status !== "cancelled" && !s.hostMemberId)) warnings.push("Có buổi chưa có host.");
  if (ctx.ledger.unassignedPayer > 0) warnings.push(`Còn ${formatVND(ctx.ledger.unassignedPayer)} khoản chi chưa rõ người ứng tiền.`);
  const counted = new Set(ctx.ledger.days.map((d) => d.sessionId));
  const uncounted = ctx.expenses.filter((e) => e.sessionId && !counted.has(e.sessionId)).reduce((sum, e) => sum + e.amount, 0);
  if (uncounted > 0) warnings.push(`Còn ${formatVND(uncounted)} khoản chi của buổi chưa điểm danh, chưa tính vào Tổng chi.`);
  if (ctx.ledger.unallocated > 0) warnings.push(`Còn ${formatVND(ctx.ledger.unallocated)} khoản cả tháng chưa có buổi nào để chia.`);

  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader
        context={monthTitle(ctx.month.year, ctx.month.month)}
        title="Tổng quan"
        actions={<MonthStatusBadge status={ctx.month.status} />}
        tabs={<MonthTabs />}
      />

      {warnings.length ? (
        <Notice tone="warning" icon={AlertTriangle}>
          <ul className="grid list-none gap-1 text-warning">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </Notice>
      ) : null}

      <MonthBill totals={totals} />

      <Card className="min-w-0">
        {attendanceDays.length === 0 ? (
          <>
            <SectionTitle>Bảng thống kê buổi chơi</SectionTitle>
            <div className="grid justify-items-start gap-4">
              <p className="text-sm text-muted-foreground">Chưa có buổi nào được điểm danh.</p>
              <Button asChild size="touch"><Link href={`/g/${slug}/m/${ym}/sessions`}>Xem các buổi</Link></Button>
            </div>
          </>
        ) : (
          <ExpandableTable heading="Bảng thống kê buổi chơi" title={`Bảng thống kê buổi chơi ${monthTitle(ctx.month.year, ctx.month.month).toLowerCase()}`}>
          <div>
            <table className="w-full min-w-max border-separate border-spacing-0 text-sm [&_tbody_tr+tr_td]:border-t [&_th]:border-b [&_th]:bg-card [&_th]:font-medium">
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  <th className="sticky top-0 left-0 z-20 hidden w-12 min-w-12 px-3 py-3 sm:table-cell">STT</th>
                  <th className="sticky top-0 left-0 z-20 px-3 py-3 sm:left-12">Họ tên</th>
                  <th className="sticky top-0 z-10 hidden px-3 py-3 sm:table-cell">Giới tính</th>
                  {attendanceDays.map((d) => (
                    <th key={d.sessionId} className="sticky top-0 z-10 px-3 py-3 text-center whitespace-nowrap">
                      <span className="text-sm font-medium text-foreground">{weekdayDate(d.playDate)}</span>
                      {d.timeLabel ? <span className="block text-xs font-normal">{d.timeLabel}</span> : null}
                      {d.courtName ? <span className="mx-auto block w-max max-w-40 text-xs font-normal wrap-anywhere whitespace-normal">{d.courtName}</span> : null}
                    </th>
                  ))}
                  <th className="sticky top-0 z-10 px-3 py-3 text-center">Tổng buổi</th>
                  <th className="sticky top-0 z-10 px-3 py-3 text-right">Tiền phải đóng</th>
                </tr>
              </thead>
              <tbody>
                {statRows.map((r, i) => (
                  <tr key={r.id} className="group hover:bg-tile">
                    <td className="sticky left-0 z-10 hidden bg-card px-3 py-2.5 text-muted-foreground group-hover:bg-tile sm:table-cell">{i + 1}</td>
                    <td className="sticky left-0 z-10 bg-card px-3 py-2.5 font-medium group-hover:bg-tile sm:left-12"><span className="block w-max max-w-32 wrap-anywhere sm:max-w-64">{r.name}</span></td>
                    <td className="hidden px-3 py-2.5 whitespace-nowrap text-muted-foreground sm:table-cell">{r.gender}</td>
                    {attendanceDays.map((d) => (
                      <td key={d.sessionId} className="px-3 py-2.5 text-center text-primary">
                        {r.attended.has(d.sessionId) ? <Check className="mx-auto size-4" aria-label="Có mặt" /> : null}
                      </td>
                    ))}
                    <td className="px-3 py-2.5 text-center">{r.count}</td>
                    <td className="px-3 py-2.5 text-right font-medium"><MoneyAmount amount={r.owed} /></td>
                  </tr>
                ))}
                <tr className="font-medium">
                  <td className="sticky left-0 z-10 hidden bg-tile px-3 py-3 sm:table-cell" />
                  <td className="sticky left-0 z-10 bg-tile px-3 py-3 sm:left-12"><span className="block w-max max-w-32 sm:max-w-64">Số người mỗi buổi</span></td>
                  <td className="hidden bg-tile px-3 py-3 sm:table-cell" />
                  {attendanceDays.map((d) => (
                    <td key={d.sessionId} className="bg-tile px-3 py-3 text-center">{d.attendeeCount}</td>
                  ))}
                  <td className="bg-tile px-3 py-3 text-center">{totalSessionsJoined}</td>
                  <td className="bg-tile px-3 py-3 text-right"><MoneyAmount amount={totalOwed} /></td>
                </tr>
              </tbody>
            </table>
          </div>
          </ExpandableTable>
        )}
        <p className="mt-4 text-sm text-muted-foreground">
          Tổng cả tháng: {attendanceDays.length} buổi, {totalSessionsJoined} lượt tham gia, tổng tiền mọi người phải đóng <MoneyAmount amount={totalOwed} />.
        </p>
      </Card>
    </div>
  );
}
