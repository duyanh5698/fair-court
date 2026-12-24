import { cn } from "@/lib/utils";

const tones = {
  neutral: "bg-foreground/8 text-muted-foreground",
  brand: "bg-brand-mint text-accent-foreground",
  positive: "bg-positive-soft text-positive",
  warning: "bg-warning-soft text-warning",
  negative: "bg-negative-soft text-negative",
};

/** Small pill for a state or a role. Not a button: nothing happens on tap. */
export function Badge({ tone = "neutral", className, ...props }: React.ComponentProps<"span"> & { tone?: keyof typeof tones }) {
  return (
    <span
      className={cn("inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap", tones[tone], className)}
      {...props}
    />
  );
}

/** Whether a month can still be written to, worded the same everywhere */
export function MonthStatusBadge({ status }: { status: string }) {
  const locked = status === "settled";
  return <Badge tone={locked ? "neutral" : "brand"}>{locked ? "Đã khoá" : "Đang mở"}</Badge>;
}
