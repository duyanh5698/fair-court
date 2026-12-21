import Link from "next/link";
import { notFound } from "next/navigation";

import { Card, SectionTitle } from "@/components/fc/card";
import { MoneyAmount } from "@/components/money-amount";
import { requireGroupAccess } from "@/server/access";
import { listMonths, loadMonth } from "@/server/data";
import { computeMonth } from "@/lib/ledger";
import { monthTitle, ymLabel } from "@/lib/form";
import { findGroupBySlug } from "@/server/data";

export const metadata = { title: "Các tháng" };

export default async function GroupHome({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { group, viewer } = await requireGroupAccess(slug);
  if (!(await findGroupBySlug(slug))) notFound();
  const months = await listMonths(group.id);
  const rows = await Promise.all(
    months.map(async (m) => {
      const ctx = await loadMonth(group, m);
      return { m, ledger: ctx.ledger };
    }),
  );
  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm text-muted-foreground">Xin chào{viewer.memberName ? `, ${viewer.memberName}` : ""}</p>
        <h1 className="font-heading text-3xl font-bold">{group.name}</h1>
      </div>
      <Card>
        <SectionTitle>Các tháng</SectionTitle>
        {rows.length === 0 ? (
          <p className="text-muted-foreground">Chưa có tháng nào. Admin tạo tháng mới hoặc nhập file Excel.</p>
        ) : (
          <ul className="grid gap-3">
            {rows.map(({ m, ledger }) => (
              <li key={m.id}>
                <Link
                  href={`/g/${slug}/m/${ymLabel(m.year, m.month)}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-background p-4 transition-colors hover:bg-brand-soft"
                >
                  <div>
                    <p className="font-heading text-lg font-bold">{monthTitle(m.year, m.month)}</p>
                    <p className="text-sm text-muted-foreground">
                      {ledger.totals.sessionsWithPlayers} buổi · {ledger.totals.lessons} lượt chơi ·{" "}
                      {m.status === "settled" ? "đã khoá" : "đang mở"}
                    </p>
                  </div>
                  <MoneyAmount amount={ledger.totals.net} signed />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <p className="text-sm">
        <Link href={`/g/${slug}/tong-quan`} className="font-semibold text-primary underline-offset-4 hover:underline">
          Tổng quan các tháng →
        </Link>
      </p>
      {viewer.admin ? (
        <p className="text-sm">
          <Link href={`/admin/g/${slug}`} className="font-semibold text-primary underline-offset-4 hover:underline">
            Quản trị nhóm
          </Link>
        </p>
      ) : null}
    </div>
  );
}

export { computeMonth };
