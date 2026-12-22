import { notFound } from "next/navigation";

import { Card, SectionTitle } from "@/components/fc/card";
import { HostNotice } from "@/components/fc/host-notice";
import { ExpenseForm } from "@/components/fc/expense-form";
import { canWriteMonth } from "@/server/access";
import { PageHeader } from "@/components/page-header";
import { MonthTabs } from "@/features/fc/month-tabs";
import { loadMonthPage } from "@/server/month-page";

export const metadata = { title: "Sửa khoản chi" };

export default async function EditExpensePage({ params }: { params: Promise<{ slug: string; ym: string; id: string }> }) {
  const { slug, ym, id } = await params;
  const { members, viewer, ctx } = await loadMonthPage(slug, ym);
  const expense = ctx.expenses.find((e) => e.id === id);
  if (!expense) notFound();
  const editable = canWriteMonth(viewer, ctx.month.status);
  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader
        backHref={expense.sessionId ? `/g/${slug}/s/${expense.sessionId}` : `/g/${slug}/m/${ym}/sessions`}
        backLabel="Về buổi chơi"
        title="Sửa khoản chi"
        tabs={<MonthTabs />}
      />
      <Card>
        <SectionTitle>{expense.title}</SectionTitle>
        {editable ? (
          <ExpenseForm
            slug={slug}
            ym={ym}
            members={members}
            sessions={ctx.sessions}
            canDelete
            defaults={{
              id: expense.id,
              purchasedOn: expense.purchasedOn,
              title: expense.title,
              category: expense.category,
              quantity: expense.quantity,
              unitPrice: expense.unitPrice,
              payerMemberId: expense.payerMemberId ?? "",
              sessionId: expense.sessionId ?? "",
            }}
          />
        ) : (
          <HostNotice slug={slug} what="Sửa khoản chi" closed={ctx.month.status !== "open"} />
        )}
      </Card>
    </div>
  );
}
