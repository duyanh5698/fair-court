import { notFound } from "next/navigation";

import { Card, SectionTitle } from "@/components/fc/card";
import { HostNotice } from "@/components/fc/host-notice";
import { ExpenseForm } from "@/components/fc/expense-form";
import { canWriteMonth } from "@/server/access";
import { loadMonthPage } from "@/server/month-page";

export const metadata = { title: "Sửa khoản chi" };

export default async function EditExpensePage({ params }: { params: Promise<{ slug: string; ym: string; id: string }> }) {
  const { slug, ym, id } = await params;
  const { members, viewer, ctx } = await loadMonthPage(slug, ym);
  const expense = ctx.expenses.find((e) => e.id === id);
  if (!expense) notFound();
  const editable = canWriteMonth(viewer, ctx.month.status);
  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm text-muted-foreground">{ctx.group.name}</p>
        <h1 className="font-heading text-3xl font-bold">Sửa khoản chi</h1>
      </div>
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
