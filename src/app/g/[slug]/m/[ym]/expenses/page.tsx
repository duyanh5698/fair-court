import Link from "next/link";

import { Card, SectionTitle } from "@/components/fc/card";
import { MonthNav } from "@/components/fc/month-nav";
import { MoneyAmount } from "@/components/money-amount";
import { canEditExpense } from "@/server/access";
import { loadMonthPage } from "@/server/month-page";
import { CATEGORY_LABEL, weekdayDate } from "@/lib/fc-format";
import { formatVND } from "@/lib/money";
import { dateVN } from "@/lib/fc-format";

export const metadata = { title: "Chi phí" };

export default async function ExpensesPage({ params }: { params: Promise<{ slug: string; ym: string }> }) {
  const { slug, ym } = await params;
  const { viewer, ctx } = await loadMonthPage(slug, ym);
  const nameOf = (id: string | null) => (id ? (ctx.memberById.get(id)?.name ?? "") : "chưa rõ");
  const total = ctx.expenses.reduce((sum, e) => sum + e.amount, 0);
  const byPayer = new Map<string, number>();
  for (const e of ctx.expenses) {
    const key = e.payerMemberId ?? "";
    byPayer.set(key, (byPayer.get(key) ?? 0) + e.amount);
  }
  const isOpen = ctx.month.status === "open";

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm text-muted-foreground">{ctx.group.name}</p>
        <h1 className="font-heading text-3xl font-bold">Chi phí</h1>
        <p className="text-sm text-muted-foreground">Ai mua gì, ai đã ứng tiền, và khoản đó thuộc buổi nào.</p>
      </div>
      <MonthNav slug={slug} ym={ym} active="/expenses" />

      <div className="grid gap-4 md:grid-cols-[1fr_1fr]">
        <Card>
          <p className="text-sm text-muted-foreground">Tổng chi trong tháng</p>
          <p className="mt-1 text-3xl font-bold">{formatVND(total)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Gồm tiền sân ({formatVND(ctx.ledger.totals.courtCost)}) và các khoản bên dưới.</p>
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">Ai đã ứng</p>
          <ul className="mt-2 grid gap-1 text-sm">
            {[...byPayer.entries()].map(([id, amount]) => (
              <li key={id || "none"} className="flex justify-between">
                <span>{id ? nameOf(id) : "Chưa rõ người chi"}</span>
                <span className="font-semibold">{formatVND(amount)}</span>
              </li>
            ))}
            {byPayer.size === 0 ? <li className="text-muted-foreground">Chưa có khoản chi.</li> : null}
          </ul>
        </Card>
      </div>

      <Card>
        <SectionTitle aside={isOpen ? <Link href={`/g/${slug}/m/${ym}/expenses/new`} className="text-sm font-semibold text-primary">+ Thêm khoản chi</Link> : null}>
          Danh sách
        </SectionTitle>
        {ctx.expenses.length === 0 ? (
          <p className="text-muted-foreground">Chưa có khoản chi nào trong tháng.</p>
        ) : (
          <ul className="grid gap-2">
            {ctx.expenses.map((e) => {
              const editable = canEditExpense(viewer, e, { month: ctx.month, sessions: ctx.sessions });
              const session = e.sessionId ? ctx.sessions.find((s) => s.id === e.sessionId) : null;
              return (
                <li key={e.id} className="rounded-2xl border bg-background p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold">
                        {e.title}{" "}
                        <span className="text-sm font-normal text-muted-foreground">· {CATEGORY_LABEL[e.category]}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {dateVN(e.purchasedOn)} · {e.quantity} × {formatVND(e.unitPrice)} · ứng: {nameOf(e.payerMemberId)} ·{" "}
                        {session ? `buổi ${weekdayDate(session.playDate)}` : "cả tháng"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <MoneyAmount amount={e.amount} className="font-bold" />
                      {editable && isOpen ? (
                        <Link href={`/g/${slug}/m/${ym}/expenses/${e.id}`} className="text-sm font-semibold text-primary">Sửa</Link>
                      ) : null}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
