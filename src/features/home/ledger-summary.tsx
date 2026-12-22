import { AnimatedMoney } from "@/components/animated-money";
import { Card, SectionTitle } from "@/components/fc/card";

/** Totals over every group, for the admin */
export function LedgerSummary({ total, groups, openMonths }: { total: number; groups: number; openMonths: number }) {
  return (
    <Card>
      <SectionTitle aside={<span className="text-sm text-muted-foreground">Mọi nhóm</span>}>Sổ chung</SectionTitle>
      <dl className="grid grid-cols-1 gap-2 @2xl:grid-cols-[2fr_1fr_1fr]">
        <Figure label="Tổng chi đã ghi">
          <AnimatedMoney amount={total} />
        </Figure>
        <Figure label="Nhóm">{groups}</Figure>
        <Figure label="Tháng đang mở">{openMonths}</Figure>
      </dl>
    </Card>
  );
}

function Figure({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 rounded-2xl bg-tile px-5 py-4 @2xl:grid @2xl:justify-stretch @2xl:gap-1">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-2xl tracking-tight">{children}</dd>
    </div>
  );
}
