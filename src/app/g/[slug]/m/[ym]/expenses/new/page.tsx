import { Card, SectionTitle } from "@/components/fc/card";
import { HostNotice } from "@/components/fc/host-notice";
import { canWriteMonth } from "@/lib/rules";
import { ExpenseForm } from "@/components/fc/expense-form";
import { PageHeader } from "@/components/page-header";
import { MonthTabs } from "@/features/fc/month-tabs";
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
  const canWrite = canWriteMonth(viewer, ctx.month.status);
  const sessionId = ctx.sessions.some((s) => s.id === session) ? session! : "";
  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader context={ctx.group.name} title="Thêm khoản chi" tabs={<MonthTabs />} />
      {!canWrite ? <HostNotice slug={slug} what="Ghi khoản chi" closed={ctx.month.status !== "open"} /> : (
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
            payerMemberId: "",
            sessionId,
          }}
        />
      </Card>
      )}
    </div>
  );
}
