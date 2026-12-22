import Link from "next/link";
import { AlertTriangle, Check } from "lucide-react";

import { Effect } from "@/components/animate-ui/primitives/effects/effect";
import { AnimatedMoney } from "@/components/animated-money";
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

function Stat({ label, children, note, index }: { label: string; children: React.ReactNode; note?: string; index: number }) {
  return (
    <Effect inView slide={{ offset: 24 }} delay={index * 80} className="h-full">
      <div className="flex h-full flex-col gap-2 rounded-3xl bg-card p-5 md:p-6 dark:border">
        <p className="text-sm font-semibold text-muted-foreground">{label}</p>
        <div className="text-3xl font-bold tracking-tight">{children}</div>
        {note ? <p className="mt-auto text-xs text-muted-foreground">{note}</p> : null}
      </div>
    </Effect>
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
    <div className="grid grid-cols-1 gap-8">
      <PageHeader
        context={ctx.group.name}
        title={monthTitle(ctx.month.year, ctx.month.month)}
        actions={
          <span className={cn("rounded-full px-3 py-1 text-sm font-semibold", ctx.month.status === "settled" ? "bg-positive-soft text-positive" : "bg-brand-soft text-primary")}>
            {ctx.month.status === "settled" ? "Đã khoá" : "Đang mở"}
          </span>
        }
        tabs={<MonthTabs />}
      />

      {warnings.length ? (
        <div className="flex gap-3 rounded-2xl border border-warning/40 bg-warning-soft p-5">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />
          <ul className="grid list-none gap-1 text-sm font-semibold text-warning">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @4xl:grid-cols-4">
        <Stat label="Tổng thu (phí)" index={0}>
          <AnimatedMoney amount={totals.totalFee} />
        </Stat>
        <Stat label="Tổng chi" index={1} note={`Sân ${formatVND(totals.courtCost)} · khoản khác ${formatVND(totals.totalCost - totals.courtCost)}`}>
          <AnimatedMoney amount={totals.totalCost} />
        </Stat>
        <Stat label="Thu − Chi" index={2} note={totals.net >= 0 ? "Thu đủ hoặc dư tiền" : "Thu chưa đủ chi"}>
          <AnimatedMoney amount={totals.net} signed />
        </Stat>
        <Stat label="Buổi / lượt chơi" index={3} note="Số buổi có người chơi / tổng lượt tham gia">
          {totals.sessionsWithPlayers} <span className="text-xl text-muted-foreground">/ {totals.lessons}</span>
        </Stat>
      </div>

      <Card className="min-w-0">
        <SectionTitle>Bảng thống kê buổi chơi</SectionTitle>
        {attendanceDays.length === 0 ? (
          <div className="grid justify-items-start gap-4">
            <p className="text-sm text-muted-foreground">Chưa có buổi nào được điểm danh.</p>
            <Button asChild size="touch"><Link href={`/g/${slug}/m/${ym}/sessions`}>Xem các buổi</Link></Button>
          </div>
        ) : (
          <ExpandableTable title={`Bảng thống kê buổi chơi · ${monthTitle(ctx.month.year, ctx.month.month)}`}>
          <div>
            <table className="w-full min-w-max border-separate border-spacing-0 text-sm [&_tbody_td]:border-t">
              <thead>
                <tr className="bg-inverse text-left text-inverse-foreground">
                  <th className="sticky top-0 left-0 z-20 rounded-tl-lg bg-inverse px-3 py-3 font-semibold">STT</th>
                  <th className="sticky top-0 left-12 z-20 bg-inverse px-3 py-3 font-semibold">Họ tên</th>
                  <th className="sticky top-0 z-10 bg-inverse px-3 py-3 font-semibold">Giới tính</th>
                  {attendanceDays.map((d) => (
                    <th key={d.sessionId} className="sticky top-0 z-10 bg-inverse px-3 py-3 text-center font-semibold whitespace-nowrap">
                      {weekdayDate(d.playDate)}
                      {d.timeLabel ? <span className="tabular block text-xs font-normal text-white/70">{d.timeLabel}</span> : null}
                      {d.courtName ? <span className="mx-auto block w-max max-w-40 text-xs font-normal wrap-anywhere whitespace-normal text-white/70">{d.courtName}</span> : null}
                    </th>
                  ))}
                  <th className="sticky top-0 z-10 bg-inverse px-3 py-3 text-center font-semibold">Tổng buổi</th>
                  <th className="sticky top-0 z-10 rounded-tr-lg bg-inverse px-3 py-3 text-right font-semibold">Tiền phải đóng</th>
                </tr>
              </thead>
              <tbody>
                {statRows.map((r, i) => (
                  <tr key={r.id} className="border-t">
                    <td className="sticky left-0 z-10 bg-card px-3 py-2.5 text-muted-foreground">{i + 1}</td>
                    <td className="sticky left-12 z-10 bg-card px-3 py-2.5 font-semibold"><span className="block w-max max-w-32 wrap-anywhere sm:max-w-64">{r.name}</span></td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{r.gender}</td>
                    {attendanceDays.map((d) => (
                      <td key={d.sessionId} className="px-3 py-2.5 text-center font-bold text-primary">
                        {r.attended.has(d.sessionId) ? <Check className="mx-auto size-4" aria-label="Có mặt" /> : null}
                      </td>
                    ))}
                    <td className="px-3 py-2.5 text-center font-semibold">{r.count}</td>
                    <td className="px-3 py-2.5 text-right"><MoneyAmount amount={r.owed} /></td>
                  </tr>
                ))}
                <tr className="border-t bg-brand-soft font-semibold">
                  <td className="sticky left-0 z-10 bg-brand-soft px-3 py-3" />
                  <td className="sticky left-12 z-10 bg-brand-soft px-3 py-3"><span className="block w-max max-w-32 sm:max-w-64">Số người mỗi buổi</span></td>
                  <td className="bg-brand-soft px-3 py-3" />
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
        <p className="mt-4 text-sm font-semibold">
          Tổng cả tháng: {attendanceDays.length} buổi, {totalSessionsJoined} lượt tham gia, tổng tiền mọi người phải đóng {formatVND(totalOwed)}.
        </p>
      </Card>
    </div>
  );
}
