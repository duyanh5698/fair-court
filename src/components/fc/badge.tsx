import { cn } from "@/lib/utils";

const tones = {
  neutral: "bg-foreground/8 text-muted-foreground",
  brand: "bg-brand-soft text-accent-foreground",
  positive: "bg-positive-soft text-positive",
  warning: "bg-warning-soft text-warning",
  negative: "bg-negative-soft text-negative",
};

type Tone = keyof typeof tones;

/** Small tag for a role or a kind. Not a button: nothing happens on tap. */
export function Badge({ tone = "neutral", className, ...props }: React.ComponentProps<"span"> & { tone?: Tone }) {
  return (
    <span
      className={cn("inline-flex w-fit shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-xs leading-none font-medium whitespace-nowrap", tones[tone], className)}
      {...props}
    />
  );
}

const dots: Record<Tone, string> = {
  neutral: "bg-muted-foreground/50",
  brand: "bg-primary",
  positive: "bg-positive",
  warning: "bg-warning",
  negative: "bg-negative",
};

const inks: Record<Tone, string> = {
  neutral: "text-muted-foreground",
  brand: "text-foreground",
  positive: "text-positive",
  warning: "text-warning",
  negative: "text-negative",
};

/** Where something stands, as a coloured dot and a few words: lighter in a list than a row of filled tags. */
export function Status({ tone = "neutral", className, children, ...props }: React.ComponentProps<"span"> & { tone?: Tone }) {
  return (
    <span className={cn("inline-flex w-fit items-center gap-2 text-sm font-medium", inks[tone], className)} {...props}>
      <span aria-hidden className={cn("size-2 shrink-0 rounded-full", dots[tone])} />
      {children}
    </span>
  );
}

/** Whether a month can still be written to, worded the same everywhere */
export function MonthStatusBadge({ status }: { status: string }) {
  const locked = status === "settled";
  return <Status tone={locked ? "neutral" : "brand"}>{locked ? "Đã khoá" : "Đang mở"}</Status>;
}
