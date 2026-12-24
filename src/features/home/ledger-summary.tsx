import { BookOpenText } from "lucide-react";

import { AnimatedMoney } from "@/components/animated-money";
import { Card, SectionTitle } from "@/components/fc/card";
import { Metric, Metrics } from "@/components/fc/stat-card";

/** Totals over every group, for the admin */
export function LedgerSummary({ total, groups, openMonths }: { total: number; groups: number; openMonths: number }) {
  return (
    <Card>
      <SectionTitle icon={BookOpenText} aside={<span className="text-sm text-muted-foreground">Mọi nhóm</span>}>
        Sổ chung
      </SectionTitle>
      <Metrics>
        <Metric label="Tổng chi đã ghi">
          <AnimatedMoney amount={total} />
        </Metric>
        <Metric label="Nhóm" unit="nhóm">
          {groups}
        </Metric>
        <Metric label="Tháng đang mở" unit="tháng">
          {openMonths}
        </Metric>
      </Metrics>
    </Card>
  );
}
