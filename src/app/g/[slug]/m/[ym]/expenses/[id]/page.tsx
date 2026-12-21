import { notFound } from "next/navigation";

import { Card, SectionTitle } from "@/components/fc/card";
import { ExpenseForm } from "@/components/fc/expense-form";
import { MonthNav } from "@/components/fc/month-nav";
import { canEditExpense } from "@/server/access";
import { loadMonthPage } from "@/server/month-page";

export const metadata = { title: "Sửa khoản chi" };

export default async function EditExpensePage({ params }: { params: Promise<{ slug: string; ym: string; id: string }> }) {
  const { slug, ym, id } = await params;
  const { members, viewer, ctx } = await loadMonthPage(slug, ym);
  const expense = ctx.expenses.find((e) => e.id === id);
  if (!expense) notFound();
  const editable = canEditExpense(viewer, expense, { month: ctx.month, sessions: ctx.sessions });
  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm text-muted-foreground">{ctx.group.name}</p>
        <h1 className="font-heading text-3xl font-bold">Sửa khoản chi</h1>
      </div>
      <MonthNav slug={slug} ym={ym} active="/expenses" />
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
          <p className="text-muted-foreground">Bạn không có quyền sửa khoản này. Chỉ người chi, host của buổi hoặc host tháng sửa được.</p>
        )}
      </Card>
    </div>
  );
}
