import { cn } from "@/lib/utils";

const tones = {
  neutral: "bg-muted text-foreground/80",
  brand: "bg-primary text-primary-foreground",
  positive: "bg-positive-soft text-positive",
  warning: "bg-warning-soft text-warning",
  negative: "bg-negative-soft text-negative",
};

type Tone = keyof typeof tones;

/** Small filled tag for a role or a kind. Not a button: nothing happens on tap. */
export function Badge({ tone = "neutral", className, ...props }: React.ComponentProps<"span"> & { tone?: Tone }) {
  return (
    <span
      className={cn("inline-flex w-fit shrink-0 items-center gap-1.5 rounded-sm px-2 py-1 text-xs leading-none font-bold whitespace-nowrap", tones[tone], className)}
      {...props}
    />
  );
}

const lines: Record<Tone, string> = {
  neutral: "border-input text-muted-foreground",
  brand: "border-primary/60 text-primary",
  positive: "border-positive/60 text-positive",
  warning: "border-warning/60 text-warning",
  negative: "border-negative/70 text-negative",
};

/** Where something stands, as a round tag with a coloured line: lighter in a list than a row of filled tags. */
export function Status({ tone = "neutral", className, children, ...props }: React.ComponentProps<"span"> & { tone?: Tone }) {
  return (
    <span className={cn("inline-flex w-fit items-center rounded-full border bg-card px-2.5 py-0.5 text-[0.8125rem] leading-5 font-semibold", lines[tone], className)} {...props}>
      {children}
    </span>
  );
}

/** A red disc with "!": this needs someone's attention. Decorative; the words beside it say what. */
export function AlertDot({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive text-sm leading-none font-bold text-white dark:text-background", className)}>
      !
    </span>
  );
}

/** Whether a month can still be written to, worded the same everywhere */
export function MonthStatusBadge({ status, className }: { status: string; className?: string }) {
  const locked = status === "settled";
  return <Status tone={locked ? "neutral" : "brand"} className={className}>{locked ? "Đã khoá" : "Đang mở"}</Status>;
}

/** Fixed tones for what a cost is for: pale in light, deep in dark, and not tied to the interface colour */
const kinds: Record<string, string> = {
  san: "bg-[#D9EEE6] text-[#1F5F50] dark:bg-[#1D3A32] dark:text-[#A9DFCE]",
  cau: "bg-[#FFF1B8] text-[#6B4A00] dark:bg-[#3D3312] dark:text-[#F2D77A]",
  nuoc: "bg-[#DCEEFB] text-[#0E4A6E] dark:bg-[#17334A] dark:text-[#A9D4F2]",
  doan: "bg-[#FFE0D6] text-[#8A2C1A] dark:bg-[#47241C] dark:text-[#F5B8A8]",
  khac: "bg-[#E6E9EC] text-[#3F474D] dark:bg-[#2D3438] dark:text-[#C5CDD2]",
};

/** What a cost is for, as a pale tag of its own colour */
export function KindTag({ kind, children, className }: { kind: string; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex w-22 shrink-0 items-center justify-center rounded-sm px-2 py-1.5 text-xs leading-none font-bold whitespace-nowrap", kinds[kind] ?? kinds.khac, className)}>
      {children}
    </span>
  );
}
