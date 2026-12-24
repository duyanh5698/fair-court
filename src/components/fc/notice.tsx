import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const boxes = {
  neutral: "bg-card shadow-card",
  brand: "bg-brand-soft",
  positive: "bg-positive-soft",
  warning: "bg-warning-soft",
  negative: "bg-negative-soft",
};

const inks = {
  neutral: "text-muted-foreground",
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
    <div className={cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl py-3 pr-3 pl-4", boxes[tone], className)}>
      <div className="flex min-w-0 items-start gap-3 py-1">
        <Icon className={cn("mt-0.5 size-4.5 shrink-0", inks[tone])} aria-hidden />
        <div className="min-w-0 text-sm">
          {title ? <p className={cn("text-base leading-snug font-medium", loud && inks[tone])}>{title}</p> : null}
          {children}
        </div>
      </div>
      {action}
    </div>
  );
}
