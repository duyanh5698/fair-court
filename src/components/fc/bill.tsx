import { cn } from "@/lib/utils";

/** A paper bill: what it is on the left, dots, how much on the right. */
export function Bill({ className, ...props }: React.ComponentProps<"dl">) {
  return <dl className={cn("grid grid-cols-1 gap-2.5", className)} {...props} />;
}

type RowProps = {
  label: React.ReactNode;
  /** A second, quieter line under the label */
  note?: React.ReactNode;
  /** A part of the row above: set in and quieter */
  sub?: boolean;
  /** The line the bill adds up to */
  total?: boolean;
  children: React.ReactNode;
  className?: string;
};

/** One line of a bill. The dots are drawn by the row itself, between its label and its amount. */
export function BillRow({ label, note, sub, total, children, className }: RowProps) {
  return (
    <div
      className={cn(
        "grid min-w-0 grid-cols-[minmax(0,auto)_minmax(1.5rem,1fr)_auto] items-baseline before:col-start-2 before:row-start-1 before:leader before:content-['']",
        sub && "pl-4 text-sm text-muted-foreground",
        total && "border-t pt-3",
        className,
      )}
    >
      <dt className={cn("col-start-1 row-start-1 min-w-0 wrap-anywhere", total && "font-medium")}>{label}</dt>
      <dd className={cn("col-start-3 row-start-1 text-right", total ? "fc-numeral text-xl" : sub ? "" : "font-medium")}>{children}</dd>
      {note ? <dd className="col-span-3 text-sm text-muted-foreground wrap-anywhere">{note}</dd> : null}
    </div>
  );
}
