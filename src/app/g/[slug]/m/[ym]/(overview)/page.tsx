import Link from "next/link";
import { AlertTriangle, Check } from "lucide-react";

import { AnimatedMoney } from "@/components/animated-money";
import { MonthStatusBadge } from "@/components/fc/badge";
import { Card, SectionTitle } from "@/components/fc/card";
import { ExpandableTable } from "@/features/fc/expandable-table";
import { MonthTabs } from "@/features/fc/month-tabs";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { MoneyAmount } from "@/components/money-amount";
import { formatVND } from "@/lib/money";
import { monthTitle } from "@/lib/form";
import { weekdayDate } from "@/lib/fc-format";
import { cn } from "@/lib/utils";
import { loadMonthPage } from "@/server/month-page";

export const metadata = { title: "Tổng quan tháng" };

/** One figure of the month on its own white tile: what it is on the left, how much on the right. */
function Stat({ label, children, note }: { label: string; children: React.ReactNode; note?: string }) {
  return (
    <div className="flex flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-0.5 rounded-2xl bg-tile px-5 py-3.5">
      <dt className="text-sm text-muted-foreground">
        {label}
        {note ? <span className="block text-xs">{note}</span> : null}
      </dt>
      <dd className="ml-auto text-xl tracking-tight">{children}</dd>
    </div>
  );
}

/** The month's answer: did the money collected cover what was spent. Green light when it did, warm when it did not. */
function NetCard({ net }: { net: number }) {
  const short = net < 0;
  return (
    <section className={cn("flex min-h-52 flex-col justify-between gap-6 rounded-3xl p-6 text-white sm:p-7", short ? "cover-short" : "cover-even")}>
      <h2 className="text-base">Thu − Chi</h2>
      <div className="grid gap-1">
        <p className="text-[clamp(1.5rem,9.5cqi,2.25rem)] leading-tight tracking-[-0.03em]"><AnimatedMoney amount={net} signed className="text-white" /></p>
        <p className="text-sm">{short ? "Thu chưa đủ chi" : "Thu đủ hoặc dư tiền"}</p>
      </div>
    </section>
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
        // An empty line where the other tabs name the month, so the tab bar does not jump between them
        context={"\u00A0"}
        title={monthTitle(ctx.month.year, ctx.month.month)}
        actions={<MonthStatusBadge status={ctx.month.status} />}
        tabs={<MonthTabs />}
      />

      {warnings.length ? (
        <div className="flex gap-3 rounded-3xl bg-warning-soft px-6 py-5">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />
          <ul className="grid list-none gap-1 text-sm text-warning">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-[1fr_1.15fr]">
        <NetCard net={totals.net} />
        <Card className="p-2 sm:p-2">
          <dl className="flex h-full flex-col gap-2">
            <Stat label="Tổng thu (phí)">
              <AnimatedMoney amount={totals.totalFee} />
            </Stat>
            <Stat label="Tổng chi" note={`Sân ${formatVND(totals.courtCost)} · khoản khác ${formatVND(totals.totalCost - totals.courtCost)}`}>
              <AnimatedMoney amount={totals.totalCost} />
            </Stat>
            <Stat label="Buổi / lượt chơi" note="Số buổi có người chơi / tổng lượt tham gia">
              {totals.sessionsWithPlayers} <span className="text-muted-foreground">/ {totals.lessons}</span>
            </Stat>
          </dl>
        </Card>
      </div>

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
          <ExpandableTable heading="Bảng thống kê buổi chơi" title={`Bảng thống kê buổi chơi · ${monthTitle(ctx.month.year, ctx.month.month)}`}>
          <div>
            <table className="w-full min-w-max border-separate border-spacing-0 text-sm [&_tbody_tr+tr_td]:border-t [&_th]:bg-card [&_th]:font-normal">
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  <th className="sticky top-0 left-0 z-20 hidden w-12 min-w-12 px-3 py-3 sm:table-cell">STT</th>
                  <th className="sticky top-0 left-0 z-20 px-3 py-3 sm:left-12">Họ tên</th>
                  <th className="sticky top-0 z-10 hidden px-3 py-3 sm:table-cell">Giới tính</th>
                  {attendanceDays.map((d) => (
                    <th key={d.sessionId} className="sticky top-0 z-10 px-3 py-3 text-center whitespace-nowrap">
                      <span className="text-sm text-foreground">{weekdayDate(d.playDate)}</span>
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
                  <td className="sticky left-0 z-10 hidden bg-brand-soft px-3 py-3 sm:table-cell" />
                  <td className="sticky left-0 z-10 bg-brand-soft px-3 py-3 sm:left-12"><span className="block w-max max-w-32 sm:max-w-64">Số người mỗi buổi</span></td>
                  <td className="hidden bg-brand-soft px-3 py-3 sm:table-cell" />
                  {attendanceDays.map((d) => (
                    <td key={d.sessionId} className="bg-brand-soft px-3 py-3 text-center">{d.attendeeCount}</td>
                  ))}
                  <td className="bg-brand-soft px-3 py-3 text-center">{totalSessionsJoined}</td>
                  <td className="bg-brand-soft px-3 py-3 text-right"><MoneyAmount amount={totalOwed} /></td>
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
