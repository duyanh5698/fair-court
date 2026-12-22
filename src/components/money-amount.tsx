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
