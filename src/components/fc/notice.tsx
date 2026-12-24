import type { LucideIcon } from "lucide-react";

import { AlertDot } from "@/components/fc/badge";
import { cn } from "@/lib/utils";

const boxes = {
  neutral: "bg-card shadow-card",
  brand: "border border-primary/35 bg-brand-soft",
  positive: "border border-positive/30 bg-positive-soft",
  warning: "border border-warning/30 bg-warning-soft",
  // The loudest: a dashed red line on white
  negative: "border border-dashed border-negative bg-card",
};

const discs = {
  neutral: "bg-brand-soft text-accent-foreground",
  brand: "bg-card text-primary",
  positive: "bg-card text-positive",
  warning: "bg-card text-warning",
  negative: "bg-negative-soft text-negative",
};

const inks = {
  neutral: "",
  brand: "text-accent-foreground",
  positive: "text-positive",
  warning: "text-warning",
  negative: "text-negative",
};

type Props = {
  tone?: keyof typeof boxes;
  icon: LucideIcon;
  /** One strong line; the children then explain it */
  title?: React.ReactNode;
  children?: React.ReactNode;
  /** The one thing to do about it, at the right (below on phones) */
  action?: React.ReactNode;
  className?: string;
};

/** Something the page has to say before its content: who you are here, what is due, what is missing. */
export function Notice({ tone = "neutral", icon: Icon, title, children, action, className }: Props) {
  const loud = tone === "warning" || tone === "negative";
  return (
    <div className={cn("relative flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-2xl px-4 py-3.5 sm:px-5", boxes[tone], className)}>
      {loud ? <AlertDot className="absolute -top-2.5 -right-2" /> : null}
      <div className="flex min-w-0 items-center gap-3.5">
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", discs[tone])}>
          <Icon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 text-sm">
          {title ? <p className={cn("text-base leading-snug font-bold", inks[tone])}>{title}</p> : null}
          {children}
        </div>
      </div>
      {action}
    </div>
  );
}
