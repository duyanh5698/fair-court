import Link from "next/link";

import { Card, SectionTitle } from "@/components/fc/card";
import { MonthNav } from "@/components/fc/month-nav";
import { MoneyAmount } from "@/components/money-amount";
import { loadMonthPage } from "@/server/month-page";
import { weekdayDate } from "@/lib/fc-format";
import { formatVND } from "@/lib/money";

export const metadata = { title: "Sổ theo ngày" };

export default async function DaysPage({ params }: { params: Promise<{ slug: string; ym: string }> }) {
  const { slug, ym } = await params;
  const { ctx } = await loadMonthPage(slug, ym);
  const { days, totals } = ctx.ledger;
  const sessionById = new Map(ctx.sessions.map((s) => [s.id, s]));
  const sum = (fn: (d: (typeof days)[number]) => number) => days.reduce((s, d) => s + fn(d), 0);

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm text-muted-foreground">{ctx.group.name}</p>
        <h1 className="font-heading text-3xl font-bold">Sổ tiền theo ngày</h1>
        <p className="text-sm text-muted-foreground">
          Mỗi buổi là một sổ khép kín. Cộng các ngày bằng tổng tháng. Bấm một ngày để xem từng người.
        </p>
      </div>
      <MonthNav slug={slug} ym={ym} active="/days" />

      {days.length === 0 ? (
        <Card>
          <p className="text-muted-foreground">Chưa có buổi nào có người chơi.</p>
        </Card>
      ) : (
        <Card className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="bg-background text-left text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Ngày</th>
                  <th className="px-3 py-3 text-right font-semibold">Người</th>
                  <th className="px-3 py-3 text-right font-semibold">Sân</th>
                  <th className="px-3 py-3 text-right font-semibold">Cầu phân bổ</th>
                  <th className="px-3 py-3 text-right font-semibold">Chi ngày</th>
                  <th className="px-3 py-3 text-right font-semibold">Chi/người</th>
                  <th className="px-3 py-3 text-right font-semibold">Phí cố định</th>
                  <th className="px-3 py-3 text-right font-semibold">Thu − Chi</th>
                </tr>
              </thead>
              <tbody>
                {days.map((d) => {
                  const s = sessionById.get(d.sessionId)!;
                  return (
                    <tr key={d.sessionId} className="border-t hover:bg-brand-soft">
                      <td className="px-4 py-3">
                        <Link href={`/g/${slug}/s/${d.sessionId}`} className="font-semibold underline-offset-4 hover:underline">
                          {weekdayDate(s.playDate)}
                        </Link>
                      </td>
                      <td className="px-3 py-3 text-right">{d.attendeeCount} ({d.males}/{d.females})</td>
                      <td className="px-3 py-3 text-right">{formatVND(d.courtFee)}</td>
                      <td className="px-3 py-3 text-right">{formatVND(d.monthShare)}</td>
                      <td className="px-3 py-3 text-right font-semibold">{formatVND(d.dayCost)}</td>
                      <td className="px-3 py-3 text-right">{formatVND(Math.round(d.dayCost / d.attendeeCount))}</td>
                      <td className="px-3 py-3 text-right">{formatVND(d.feeIncome)}</td>
                      <td className="px-3 py-3 text-right"><MoneyAmount amount={d.feeIncome - d.dayCost} signed /></td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="border-t-2 font-semibold">
                <tr>
                  <td className="px-4 py-3">Tổng {totals.sessionsWithPlayers} buổi</td>
                  <td className="px-3 py-3 text-right">{totals.lessons}</td>
                  <td className="px-3 py-3 text-right">{formatVND(totals.courtCost)}</td>
                  <td className="px-3 py-3 text-right">{formatVND(sum((d) => d.monthShare))}</td>
                  <td className="px-3 py-3 text-right">{formatVND(totals.totalCost)}</td>
                  <td className="px-3 py-3" />
                  <td className="px-3 py-3 text-right">{formatVND(totals.totalFee)}</td>
                  <td className="px-3 py-3 text-right"><MoneyAmount amount={totals.net} signed /></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Card>
      )}

      <Card>
        <SectionTitle>Đọc bảng này</SectionTitle>
        <ul className="list-disc gap-1 pl-5 text-sm text-muted-foreground">
          <li>Chi/người là chi phí thực tế của ngày chia cho người có mặt (sân + phần cầu của ngày).</li>
          <li>Thu − Chi dùng phí cố định theo giới tính, như file Excel. Âm nghĩa là ngày đó thu chưa đủ chi.</li>
          <li>Cột “Cầu phân bổ” chia khoản cả tháng theo số lượt điểm danh của từng buổi.</li>
        </ul>
      </Card>
    </div>
  );
}
