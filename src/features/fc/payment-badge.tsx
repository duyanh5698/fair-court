import { Status } from "@/components/fc/badge";
import type { PaymentState } from "@/lib/session-money";

/** The payment notice in a few words, for the list of sessions. */
export function PaymentBadge({ state, due, today, className }: { state: PaymentState; due: string | null; today: string; className?: string }) {
  if (state.kind === "paid") return <Status tone="positive" className={className}>Đã thanh toán đủ</Status>;
  if (state.kind === "none" || !due) return <Status className={className}>Chưa cần thanh toán</Status>;
  const day = due === today ? "hôm nay" : `${due.slice(8, 10)}/${due.slice(5, 7)}`;
  return state.kind === "due" ? (
    <Status tone="warning" className={className}>Cần thanh toán, hạn {day}</Status>
  ) : (
    <Status tone="negative" className={className}>Quá hạn thanh toán {day}</Status>
  );
}
