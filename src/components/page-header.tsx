import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { pageTitleFont } from "@/lib/fonts";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: string;
  description?: React.ReactNode;
  backHref?: string;
  backLabel?: string;
  actions?: React.ReactNode;
};

export function PageHeader({ title, description, backHref, backLabel = "Quay lại", actions }: PageHeaderProps) {
  return (
    <header className="space-y-3">
      {backHref && (
        <Link
          href={backHref}
          className="-ml-1 inline-flex min-h-11 items-center gap-1 rounded-md pr-2 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <ChevronLeft className="size-5" aria-hidden />
          {backLabel}
        </Link>
      )}
      {/* Narrow screens put the actions under the title so a long name keeps the full width */}
      <div className="flex flex-col gap-4 @2xl:flex-row @2xl:items-start @2xl:justify-between">
        <div className="min-w-0 space-y-1">
          <h1 className={cn(pageTitleFont, "text-3xl font-bold tracking-tight md:text-4xl")}>{title}</h1>
          {description && <div className="text-muted-foreground">{description}</div>}
        </div>
        {actions && <div className="shrink-0">{actions}</div>}
      </div>
    </header>
  );
}
