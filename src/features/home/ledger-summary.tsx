import { AnimatedMoney } from "@/components/animated-money";
import { Bill, BillRow } from "@/components/fc/bill";
import { Card, SectionTitle } from "@/components/fc/card";

/** Totals over every group, for the admin */
export function LedgerSummary({ total, groups, openMonths }: { total: number; groups: number; openMonths: number }) {
  return (
    <Card>
      <SectionTitle aside={<span className="text-sm text-muted-foreground">Mọi nhóm</span>}>Sổ chung</SectionTitle>
      <Bill className="max-w-xl">
        <BillRow label="Tổng chi đã ghi">
          <AnimatedMoney amount={total} />
        </BillRow>
        <BillRow label="Nhóm">{groups}</BillRow>
        <BillRow label="Tháng đang mở">{openMonths}</BillRow>
      </Bill>
    </Card>
  );
}
