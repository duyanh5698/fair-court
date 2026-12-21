import Link from "next/link";

import { Card, SectionTitle } from "@/components/fc/card";
import { MonthNav } from "@/components/fc/month-nav";
import { MoneyAmount } from "@/components/money-amount";
import { formatVND } from "@/lib/money";
import { FEE_MODE_LABEL, SHORTFALL_LABEL } from "@/lib/fc-format";
import { monthTitle } from "@/lib/form";
import { loadMonthPage } from "@/server/month-page";

export const metadata = { title: "Tổng quan tháng" };

export default async function MonthOverview({ params }: { params: Promise<{ slug: string; ym: string }> }) {
  const { slug, ym } = await params;
  const { ctx } = await loadMonthPage(slug, ym);
  const { totals, members, transfers } = ctx.ledger;
  const nameOf = (id: string) => ctx.memberById.get(id)?.name ?? "";
  const warnings: string[] = [];
  if (ctx.sessions.some((s) => s.status !== "cancelled" && !s.hostMemberId)) warnings.push("Có buổi chưa có host.");
  if (!ctx.month.hostMemberId) warnings.push("Tháng chưa có host tháng (người hoàn trả khoản cả tháng).");
  if (ctx.ledger.unassignedPayer > 0) warnings.push(`Còn ${formatVND(ctx.ledger.unassignedPayer)} khoản chi chưa rõ người chi.`);
  if (ctx.ledger.unallocated > 0) warnings.push(`Còn ${formatVND(ctx.ledger.unallocated)} khoản cả tháng chưa có buổi nào để chia.`);
  if (totals.shortfall > 0 && ctx.month.feeMode === "fixed") {
    warnings.push(`Phí cố định thu thiếu ${formatVND(totals.shortfall)} so với chi phí.`);
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-1">
        <p className="text-sm text-muted-foreground">{ctx.group.name}</p>
        <h1 className="font-heading text-3xl font-bold">{monthTitle(ctx.month.year, ctx.month.month)}</h1>
        <p className="text-sm text-muted-foreground">
          {FEE_MODE_LABEL[ctx.month.feeMode]} · {SHORTFALL_LABEL[ctx.month.shortfallMode]}
          {ctx.month.status === "settled" ? " · Đã khoá" : ""}
        </p>
      </div>
      <MonthNav slug={slug} ym={ym} active="" />

      {warnings.length ? (
        <Card className="border-warning/40 bg-warning-soft">
          <ul className="grid list-disc gap-1 pl-5 text-sm">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <p className="text-sm text-muted-foreground">Tổng thu (phí)</p>
          <MoneyAmount amount={totals.totalFee} className="mt-1 text-3xl font-bold" />
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">Tổng chi</p>
          <MoneyAmount amount={totals.totalCost} className="mt-1 text-3xl font-bold" />
          <p className="mt-1 text-xs text-muted-foreground">
            Sân {formatVND(totals.courtCost)} · Khoản khác {formatVND(totals.monthExpense)}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">Thu − Chi</p>
          <MoneyAmount amount={totals.net} signed className="mt-1 text-3xl font-bold" />
          <p className="mt-1 text-xs font-semibold">{totals.net >= 0 ? "DƯƠNG TIỀN" : "ÂM TIỀN"}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">Buổi / lượt chơi</p>
          <p className="mt-1 text-3xl font-bold">
            {totals.sessionsWithPlayers} / {totals.lessons}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Hoà vốn ước tính: {formatVND(totals.breakEven.male)} nam · {formatVND(totals.breakEven.female)} nữ
          </p>
        </Card>
      </div>

      <Card>
        <SectionTitle aside={<Link href={`/g/${slug}/m/${ym}/settle`} className="text-sm font-semibold text-primary">Tất toán →</Link>}>
          Số dư từng người
        </SectionTitle>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="text-left text-muted-foreground">
              <tr>
                <th className="py-2 font-semibold">Người</th>
                <th className="py-2 text-right font-semibold">Phải chịu</th>
                <th className="py-2 text-right font-semibold">Đã đóng</th>
                <th className="py-2 text-right font-semibold">Đã ứng</th>
                <th className="py-2 text-right font-semibold">Số dư</th>
              </tr>
            </thead>
            <tbody>
              {members
                .filter((m) => m.owed || m.contributed || m.advanced || m.balance)
                .map((m) => (
                  <tr key={m.memberId} className="border-t">
                    <td className="py-2 font-semibold">{nameOf(m.memberId)}</td>
                    <td className="py-2 text-right"><MoneyAmount amount={m.owed} /></td>
                    <td className="py-2 text-right"><MoneyAmount amount={m.contributed} /></td>
                    <td className="py-2 text-right"><MoneyAmount amount={m.advanced} /></td>
                    <td className="py-2 text-right"><MoneyAmount amount={m.balance} signed /></td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Số dư = đã đóng + đã ứng − phải chịu. Host giữ phần còn lại của quỹ, nên tổng luôn bằng 0.
          {transfers.length ? ` Đề xuất ${transfers.length} lượt chuyển.` : ""}
        </p>
      </Card>
    </div>
  );
}
