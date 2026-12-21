import Link from "next/link";
import { notFound } from "next/navigation";

import { Card, SectionTitle } from "@/components/fc/card";
import { MoneyAmount } from "@/components/money-amount";
import { requireGroupAccess } from "@/server/access";
import { listMonths, loadMonth } from "@/server/data";
import { monthTitle, ymLabel } from "@/lib/form";
import { formatVND } from "@/lib/money";

export const metadata = { title: "Tổng quan các tháng" };

/** F-64: all months of the group side by side (read-only). */
export default async function MultiMonthPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { group } = await requireGroupAccess(slug);
  const months = await listMonths(group.id);
  if (!months) notFound();
  const rows = await Promise.all(
    months.map(async (m) => {
      const ctx = await loadMonth(group, m);
      return { m, ctx, ledger: ctx.ledger };
    }),
  );
  const sum = (fn: (r: (typeof rows)[number]) => number) => rows.reduce((s, r) => s + fn(r), 0);

  // Cumulative balance per member across months (sum of each month's final due)
  const perMember = new Map<string, { name: string; owed: number; contributed: number; advanced: number; due: number }>();
  for (const r of rows) {
    for (const mem of r.ledger.members) {
      const name = r.ctx.memberById.get(mem.memberId)?.name;
      if (!name) continue;
      const cur = perMember.get(name) ?? { name, owed: 0, contributed: 0, advanced: 0, due: 0 };
      cur.owed += mem.owed;
      cur.contributed += mem.contributed;
      cur.advanced += mem.advanced;
      cur.due += mem.due;
      perMember.set(name, cur);
    }
  }

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm text-muted-foreground">{group.name}</p>
        <h1 className="font-heading text-3xl font-bold">Tổng quan các tháng</h1>
        <p className="text-sm text-muted-foreground">Chỉ đọc. Mỗi tháng tính riêng, dòng tổng cộng các tháng lại.</p>
      </div>

      <Card className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-background text-left text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Tháng</th>
                <th className="px-3 py-3 text-right font-semibold">Buổi</th>
                <th className="px-3 py-3 text-right font-semibold">Lượt chơi</th>
                <th className="px-3 py-3 text-right font-semibold">Thu (phí)</th>
                <th className="px-3 py-3 text-right font-semibold">Chi</th>
                <th className="px-3 py-3 text-right font-semibold">Thu − Chi</th>
                <th className="px-3 py-3 font-semibold">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ m, ledger }) => (
                <tr key={m.id} className="border-t hover:bg-brand-soft">
                  <td className="px-4 py-3">
                    <Link href={`/g/${slug}/m/${ymLabel(m.year, m.month)}`} className="font-semibold underline-offset-4 hover:underline">
                      {monthTitle(m.year, m.month)}
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-right">{ledger.totals.sessionsWithPlayers}</td>
                  <td className="px-3 py-3 text-right">{ledger.totals.lessons}</td>
                  <td className="px-3 py-3 text-right">{formatVND(ledger.totals.totalFee)}</td>
                  <td className="px-3 py-3 text-right">{formatVND(ledger.totals.totalCost)}</td>
                  <td className="px-3 py-3 text-right"><MoneyAmount amount={ledger.totals.net} signed /></td>
                  <td className="px-3 py-3">{m.status === "settled" ? "Đã chốt" : "Đang mở"}</td>
                </tr>
              ))}
            </tbody>
            {rows.length > 0 ? (
              <tfoot className="border-t-2 font-semibold">
                <tr>
                  <td className="px-4 py-3">Tổng {rows.length} tháng</td>
                  <td className="px-3 py-3 text-right">{sum((r) => r.ledger.totals.sessionsWithPlayers)}</td>
                  <td className="px-3 py-3 text-right">{sum((r) => r.ledger.totals.lessons)}</td>
                  <td className="px-3 py-3 text-right">{formatVND(sum((r) => r.ledger.totals.totalFee))}</td>
                  <td className="px-3 py-3 text-right">{formatVND(sum((r) => r.ledger.totals.totalCost))}</td>
                  <td className="px-3 py-3 text-right"><MoneyAmount amount={sum((r) => r.ledger.totals.net)} signed /></td>
                  <td />
                </tr>
              </tfoot>
            ) : null}
          </table>
        </div>
      </Card>

      {perMember.size > 0 ? (
        <Card>
          <SectionTitle>Theo từng người, cộng các tháng</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="py-2 font-semibold">Người</th>
                  <th className="py-2 text-right font-semibold">Phải chịu</th>
                  <th className="py-2 text-right font-semibold">Đã đóng</th>
                  <th className="py-2 text-right font-semibold">Đã ứng</th>
                  <th className="py-2 text-right font-semibold">Số dư tổng</th>
                </tr>
              </thead>
              <tbody>
                {[...perMember.values()].sort((a, b) => a.name.localeCompare(b.name, "vi")).map((p) => (
                  <tr key={p.name} className="border-t">
                    <td className="py-2 font-semibold">{p.name}</td>
                    <td className="py-2 text-right">{formatVND(p.owed)}</td>
                    <td className="py-2 text-right">{formatVND(p.contributed)}</td>
                    <td className="py-2 text-right">{formatVND(p.advanced)}</td>
                    <td className="py-2 text-right"><MoneyAmount amount={p.due} signed /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Số dư tổng = tổng số dư đã tất toán của từng tháng (kể cả tháng đang mở).</p>
        </Card>
      ) : null}
    </div>
  );
}
