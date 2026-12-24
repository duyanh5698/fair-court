import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { headerRoom } from "@/components/header-tools";
import { pageTitle } from "@/lib/fonts";
import { cn } from "@/lib/utils";

/** The way back from a page, in the interface colour, above everything else on it */
export function BackLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "-ml-1 inline-flex min-h-11 items-center gap-2 rounded-lg pr-2 pl-1 font-semibold text-primary underline-offset-4 transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className,
      )}
    >
      <ArrowLeft className="size-4.5 shrink-0" aria-hidden />
      {children}
    </Link>
  );
}

type PageHeaderProps = {
  title: React.ReactNode;
  /** Small line above the title: where this page belongs (the group, the month) */
  context?: React.ReactNode;
  /** A tag beside the title: what one is here */
  tag?: React.ReactNode;
  description?: React.ReactNode;
  backHref?: string;
  backLabel?: string;
  actions?: React.ReactNode;
  /** Tab bar under the title */
  tabs?: React.ReactNode;
};

/**
 * The one page heading: optional way back, context, title and a line about it; under them the tabs and the page's
 * main actions. On laptops the frame's tools sit to the right of the first lines.
 */
export function PageHeader({ title, context, tag, description, backHref, backLabel = "Quay lại", actions, tabs }: PageHeaderProps) {
  return (
    <header>
      <div className={cn("flex flex-col justify-center", headerRoom)}>
        {backHref ? (
          <p>
            <BackLink href={backHref}>{backLabel}</BackLink>
          </p>
        ) : null}
        {context ? <p className="text-sm font-semibold text-primary">{context}</p> : null}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className={pageTitle}>{title}</h1>
          {tag}
        </div>
        {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {tabs || actions ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-5">
          {tabs}
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
    </header>
  );
}
