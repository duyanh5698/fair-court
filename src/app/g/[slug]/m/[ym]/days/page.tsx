import Link from "next/link";

import { Card } from "@/components/fc/card";
import { MoneyAmount } from "@/components/money-amount";
import { formatVND } from "@/lib/money";
import { weekdayDate } from "@/lib/fc-format";
import { loadMonthPage } from "@/server/month-page";

export const metadata = { title: "Tiền từng buổi" };

/** How much each person pays for one session, and how much the session costs. */
export default async function SessionMoneyPage({ params }: { params: Promise<{ slug: string; ym: string }> }) {
  const { slug, ym } = await params;
  const { ctx } = await loadMonthPage(slug, ym);
  const { days, totals } = ctx.ledger;
  const sessionById = new Map(ctx.sessions.map((s) => [s.id, s]));
  // Fixed fees (equal or by gender) vs. the actual-cost split
  /** What one person pays for this session, in words (each session has its own split) */
  const perPerson = (d: (typeof days)[number]) => {
    const s = sessionById.get(d.sessionId)!;
    if (s.splitMode !== "gender") return `${formatVND(s.maleFee)} mỗi người`;
    return `Nam ${formatVND(s.maleFee)} · Nữ ${formatVND(s.femaleFee)}`;
  };

  return (
    <div className="grid gap-6">
      <header className="space-y-1">
        <p className="text-sm text-muted-foreground">{ctx.group.name} · tháng {ctx.month.month}/{ctx.month.year}</p>
        <h1 className="font-heading text-3xl font-bold">Tiền từng buổi</h1>
        <p className="text-sm text-muted-foreground">
          Mỗi dòng là một buổi: buổi tốn bao nhiêu tiền, có bao nhiêu người, và mỗi người phải đóng bao nhiêu.
        </p>
      </header>

      {days.length === 0 ? (
        <Card>
          <p className="text-muted-foreground">Chưa có buổi nào có người chơi. Điểm danh ở trang chi tiết buổi để có số liệu.</p>
        </Card>
      ) : (
        <Card className="p-0">
          <div className="overflow-x-auto">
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
                {days.map((d) => {
                  const s = sessionById.get(d.sessionId)!;
                  return (
                    <tr key={d.sessionId} className="border-t hover:bg-brand-soft">
                      <td className="px-5 py-4">
                        <Link href={`/g/${slug}/s/${d.sessionId}`} className="font-semibold underline-offset-4 hover:underline">
                          {weekdayDate(s.playDate)}
                        </Link>
                        {s.courtName ? <span className="block text-xs text-muted-foreground">{s.courtName}</span> : null}
                      </td>
                      <td className="px-3 py-4 text-right">{d.attendeeCount} <span className="text-xs text-muted-foreground">({d.males} nam · {d.females} nữ)</span></td>
                      <td className="px-3 py-4 text-right font-semibold">{formatVND(d.dayCost)}</td>
                      <td className="px-3 py-4 text-right">{perPerson(d)}</td>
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
      )}

      <p className="text-sm text-muted-foreground">
        <span className="font-semibold">Tổng chi buổi</span>: tiền sân và các khoản chi gắn với buổi (cộng cả phần khoản chi cả tháng). {" "}
        <span className="font-semibold">Thu được</span>: tổng tiền phí của những người có mặt. Nếu thu được ít hơn tổng chi, buổi đó đang thiếu tiền.
      </p>
    </div>
  );
}
