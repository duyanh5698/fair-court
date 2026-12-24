import type { LucideIcon } from "lucide-react";

import { IconDisc } from "@/components/fc/stat-card";
import { pageTitle } from "@/lib/fonts";
import { cn } from "@/lib/utils";

type Props = {
  icon: LucideIcon;
  /** The small line above the name: where it belongs, how it stands */
  eyebrow?: React.ReactNode;
  /** The page's title (h1) */
  title: React.ReactNode;
  /** A quieter line under the name */
  sub?: React.ReactNode;
  /** The one button that changes what the banner shows */
  action?: React.ReactNode;
  className?: string;
};

/** What a page is about, on a band of the interface's pale tint: a large icon disc, its name, and the button to edit it. */
export function Banner({ icon, eyebrow, title, sub, action, className }: Props) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-5 gap-y-4 rounded-3xl bg-brand-mint px-5 py-5 sm:px-7 sm:py-6", className)}>
      <IconDisc icon={icon} className="size-14 sm:size-18" />
      <div className="min-w-0 flex-1 basis-56">
        {eyebrow ? <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-semibold text-accent-foreground">{eyebrow}</p> : null}
        <h1 className={cn(pageTitle, "mt-0.5")}>{title}</h1>
        {sub ? <p className="text-sm text-foreground/75 wrap-anywhere">{sub}</p> : null}
      </div>
      {action ? <div className="flex flex-wrap gap-2 max-sm:w-full max-sm:*:flex-1">{action}</div> : null}
    </div>
  );
}
