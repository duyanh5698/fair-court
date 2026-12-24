import { cn } from "@/lib/utils";

/** Lines of money: what it is on the left, how much on the right, a dashed rule between the lines. */
export function Bill({ className, ...props }: React.ComponentProps<"dl">) {
  return <dl className={cn("grid grid-cols-1", className)} {...props} />;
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

/** One line of a bill. */
export function BillRow({ label, note, sub, total, children, className }: RowProps) {
  return (
    <div
      className={cn(
        "grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 border-t border-dashed border-input py-2.5 first:border-t-0 first:pt-0 last:pb-0",
        sub && "border-t-0 pt-0 pl-4 text-sm text-muted-foreground",
        total && "border-solid border-foreground/25 pt-3",
        className,
      )}
    >
      <dt className={cn("min-w-0 wrap-anywhere", total && "font-bold")}>{label}</dt>
      <dd className={cn("text-right", total ? "fc-numeral text-xl" : sub ? "" : "font-semibold")}>{children}</dd>
      {note ? <dd className="col-span-2 text-sm text-muted-foreground wrap-anywhere">{note}</dd> : null}
    </div>
  );
}

/** A table of what something is: the name of each fact on a pale column, the fact beside it. */
export function InfoTable({ className, ...props }: React.ComponentProps<"dl">) {
  return <dl className={cn("grid grid-cols-1 divide-y overflow-hidden rounded-xl border", className)} {...props} />;
}

export function InfoRow({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(6.5rem,2fr)_minmax(0,3fr)]">
      <dt className="bg-brand-soft/60 px-4 py-3 text-sm text-accent-foreground">{label}</dt>
      <dd className="min-w-0 px-4 py-3 font-semibold wrap-anywhere">{children}</dd>
    </div>
  );
}
