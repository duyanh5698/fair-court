import { Card, SectionTitle } from "@/components/fc/card";
import { ExpenseForm } from "@/components/fc/expense-form";
import { MonthNav } from "@/components/fc/month-nav";
import { loadMonthPage } from "@/server/month-page";

export const metadata = { title: "Thêm khoản chi" };

export default async function NewExpensePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; ym: string }>;
  searchParams: Promise<{ session?: string }>;
}) {
  const { slug, ym } = await params;
  const { session } = await searchParams;
  const { members, viewer, ctx } = await loadMonthPage(slug, ym);
  const sessionId = ctx.sessions.some((s) => s.id === session) ? session! : "";
  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm text-muted-foreground">{ctx.group.name}</p>
        <h1 className="font-heading text-3xl font-bold">Thêm khoản chi</h1>
      </div>
      <MonthNav slug={slug} ym={ym} active="/expenses" />
      <Card>
        <SectionTitle>Khoản mới</SectionTitle>
        <ExpenseForm
          slug={slug}
          ym={ym}
          members={members}
          sessions={ctx.sessions}
          canDelete={false}
          defaults={{
            purchasedOn: `${ctx.month.year}-${String(ctx.month.month).padStart(2, "0")}-01`,
            title: "",
            category: "cau",
            quantity: 1,
            unitPrice: 0,
            payerMemberId: viewer.memberId ?? "",
            sessionId,
          }}
        />
      </Card>
    </div>
  );
}
