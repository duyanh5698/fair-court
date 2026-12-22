import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { pageTitleFont } from "@/lib/fonts";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: React.ReactNode;
  /** Small line above the title: where this page belongs (the group, the month) */
  context?: React.ReactNode;
  description?: React.ReactNode;
  backHref?: string;
  backLabel?: string;
  actions?: React.ReactNode;
  /** Tab bar right under the title */
  tabs?: React.ReactNode;
};

/** The one page heading: optional way back, context, title, and the page's main actions. */
export function PageHeader({ title, context, description, backHref, backLabel = "Quay lại", actions, tabs }: PageHeaderProps) {
  return (
    <header className="space-y-1">
      {backHref ? (
        <Link
          href={backHref}
          className="-ml-1 inline-flex min-h-11 items-center gap-1 rounded-lg pr-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <ChevronLeft className="size-5" aria-hidden />
          {backLabel}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 space-y-1">
          {context ? <p className="text-sm text-muted-foreground">{context}</p> : null}
          <h1 className={cn(pageTitleFont, "text-3xl font-bold tracking-tight wrap-anywhere text-balance")}>{title}</h1>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {tabs ? <div className="pt-4">{tabs}</div> : null}
    </header>
  );
}
