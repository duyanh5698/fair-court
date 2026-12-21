import { cn } from "@/lib/utils";
import { formatSignedVND, formatVND } from "@/lib/money";

type MoneyAmountProps = {
  amount: number;
  /** Show +/− sign and green/red color for balances */
  signed?: boolean;
  className?: string;
};

export function MoneyAmount({ amount, signed = false, className }: MoneyAmountProps) {
  return (
    <span
      className={cn(
        "tabular whitespace-nowrap",
        signed && amount > 0 && "text-positive",
        signed && amount < 0 && "text-negative",
        className,
      )}
    >
      {signed ? formatSignedVND(amount) : formatVND(amount)}
    </span>
  );
}

export function balanceVerdict(amount: number): string {
  if (amount > 0) return "Nhận lại";
  if (amount < 0) return "Đóng thêm";
  return "Đã đủ";
}

export function BalanceVerdict({ amount, className }: { amount: number; className?: string }) {
  return (
    <span
      className={cn(
        "text-sm whitespace-nowrap",
        amount > 0 && "text-positive",
        amount < 0 && "text-negative",
        amount === 0 && "text-muted-foreground",
        className,
      )}
    >
      {balanceVerdict(amount)}
    </span>
  );
}
