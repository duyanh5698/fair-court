import { Badge } from "@/components/fc/badge";
import type { PaymentState } from "@/lib/session-money";

/** The payment notice in one pill, for the list of sessions. */
export function PaymentBadge({ state, due, today, className }: { state: PaymentState; due: string | null; today: string; className?: string }) {
  if (state.kind === "paid") return <Badge tone="positive" className={className}>Đã thanh toán đủ</Badge>;
  if (state.kind === "none" || !due) return <Badge className={className}>Chưa cần thanh toán</Badge>;
  const day = due === today ? "hôm nay" : `${due.slice(8, 10)}/${due.slice(5, 7)}`;
  return state.kind === "due" ? (
    <Badge tone="warning" className={className}>Cần thanh toán, hạn {day}</Badge>
  ) : (
    <Badge tone="negative" className={className}>Quá hạn thanh toán {day}</Badge>
  );
}
