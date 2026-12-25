import Link from "next/link";
import { MoveRight, type LucideIcon } from "lucide-react";

import { AlertDot } from "@/components/fc/badge";
import { cn } from "@/lib/utils";

/** A wash of the tone on the icon's side that fades into the card */
const cards = {
  neutral: "bg-card",
  brand: "bg-card bg-linear-to-r from-brand-soft to-card to-85%",
  positive: "bg-card bg-linear-to-r from-positive-soft to-card to-85%",
  warning: "bg-card bg-linear-to-r from-warning-soft to-card to-85%",
  negative: "bg-card bg-linear-to-r from-negative-soft to-card to-85%",
};

const discs = {
  neutral: "bg-brand-soft text-primary",
  brand: "bg-brand-mint text-accent-foreground",
  positive: "bg-positive/15 text-positive",
  warning: "bg-warning/15 text-warning",
  negative: "bg-negative/12 text-negative",
};

const arrows = {
  neutral: "text-primary",
  brand: "text-primary",
  positive: "text-positive",
  warning: "text-warning",
  negative: "text-negative",
};

/** Cards side by side, as many as fit at a readable width; fewer cards grow to fill the row */
export const cardGrid = "grid grid-cols-[repeat(auto-fit,minmax(min(100%,22rem),1fr))] gap-4";

type Props = {
  tone?: keyof typeof cards;
  icon: LucideIcon;
  label: React.ReactNode;
  /** A tag beside the label, e.g. whether a month is open */
  tag?: React.ReactNode;
  /** The figure itself */
  value: React.ReactNode;
  /** A small word after the figure, e.g. "buổi" */
  unit?: React.ReactNode;
  /** Shows the red "!" at the card's corner */
  alert?: boolean;
  /** Smaller facts under the rule: <SubStat> */
  children?: React.ReactNode;
  /** Makes the whole card a link, with an arrow at its foot */
  href?: string;
  className?: string;
};

/** One figure that matters, on a card of its own: an icon disc, what it is, the figure, and smaller facts under a rule (beside it on a wide card). */
export function StatCard({ tone = "neutral", icon: Icon, label, tag, value, unit, alert, children, href, className }: Props) {
  const body = (
    <div className="@3xl/stat:flex @3xl/stat:items-center @3xl/stat:gap-8">
      {alert ? <AlertDot className="absolute top-3 right-3 size-7 @3xl/stat:-top-2 @3xl/stat:-right-2" /> : null}
      <div className="flex items-center gap-4">
        <span className={cn("flex size-14 shrink-0 items-center justify-center rounded-full", discs[tone])}>
          <Icon className="size-6.5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-bold">
            {label}
            {tag}
          </p>
          <p className="fc-numeral mt-0.5 text-[1.75rem] leading-tight wrap-anywhere">
            {value}
            {unit ? <span className="ml-1.5 text-sm font-semibold">{unit}</span> : null}
          </p>
        </div>
      </div>
      {children || href ? (
        <div className="mt-4 flex items-end justify-between gap-3 border-t border-foreground/10 pt-3 @3xl/stat:mt-0 @3xl/stat:flex-1 @3xl/stat:items-center @3xl/stat:border-t-0 @3xl/stat:border-l @3xl/stat:py-1 @3xl/stat:pl-8">
          <div className="flex min-w-0 flex-wrap items-center gap-x-6 gap-y-2 @3xl/stat:gap-x-12">{children}</div>
          {href ? <MoveRight className={cn("size-7 shrink-0 transition-transform group-hover/stat:translate-x-1", arrows[tone])} strokeWidth={1.6} aria-hidden /> : null}
        </div>
      ) : null}
    </div>
  );
  const box = cn("@container/stat relative block rounded-3xl p-5 shadow-card", cards[tone], className);
  return href ? (
    <Link href={href} className={cn(box, "group/stat transition-shadow hover:shadow-float focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none")}>
      {body}
    </Link>
  ) : (
    <div className={box}>{body}</div>
  );
}

/** A smaller fact under a stat card's rule */
export function SubStat({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <p className="min-w-0">
      <span className="block text-xs text-muted-foreground">{label}</span>
      <span className="block font-bold tabular @3xl/stat:text-lg">{children}</span>
    </p>
  );
}

/** A strip of figures side by side, a hairline between them (one under another on phones). */
export function Metrics({ className, ...props }: React.ComponentProps<"dl">) {
  return <dl className={cn("grid grid-cols-1 divide-y sm:auto-cols-fr sm:grid-flow-col sm:divide-x sm:divide-y-0", className)} {...props} />;
}

export function Metric({ label, unit, children }: { label: React.ReactNode; unit?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="min-w-0 py-3 first:pt-0 last:pb-0 sm:px-6 sm:py-1 sm:first:pl-0 sm:last:pr-0">
      <dt className="text-sm font-semibold text-muted-foreground">{label}</dt>
      <dd className="fc-numeral mt-1 text-2xl wrap-anywhere">
        {children}
        {unit ? <span className="ml-1.5 text-sm font-semibold">{unit}</span> : null}
      </dd>
    </div>
  );
}

/** A round disc in the interface colour that carries one white icon: what a card or a banner is about */
export function IconDisc({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <span aria-hidden className={cn("flex size-12 shrink-0 items-center justify-center rounded-full bg-solid text-solid-foreground", className)}>
      <Icon className="size-[46%]" />
    </span>
  );
}
