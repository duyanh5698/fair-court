import { cn } from "@/lib/utils";

/** Grey block standing in for content that is still loading */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-full bg-foreground/6", className)} />;
}

/** Wrapper that tells screen readers the page is loading */
export function LoadingPage({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" className="grid grid-cols-1 gap-6">
      <span className="sr-only">Đang tải…</span>
      {children}
    </div>
  );
}

/** Page heading: `context` for the small line above the title, `action` for the button beside it, then the real tab bar if the page has one. */
export function HeaderSkeleton({ context = false, action = false, tabs }: { context?: boolean; action?: boolean; tabs?: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <div className="flex items-end justify-between gap-4">
        {/* As tall as the lines of PageHeader, so nothing below moves when the page arrives */}
        <div className="min-w-0 flex-1 space-y-1">
          {context ? <div className="flex h-5 items-center"><Skeleton className="h-3.5 w-28" /></div> : null}
          <div className="flex h-[2.34375rem] items-center sm:h-[2.8125rem]"><Skeleton className="h-8 w-56 max-w-full" /></div>
        </div>
        {action ? <Skeleton className="h-11 w-32" /> : null}
      </div>
      {tabs ? <div className="pt-5">{tabs}</div> : null}
    </div>
  );
}

/** The same white surface the real content sits on */
export function CardSkeleton({ title = false, className, children }: { title?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("rounded-3xl bg-card p-5 shadow-card sm:p-7", className)}>
      {title ? <Skeleton className="mb-5 h-6 w-44 max-w-full" /> : null}
      {children}
    </div>
  );
}

/** Rows of a list: two lines of text on the left, one short value on the right; `avatar` for people. */
export function RowsSkeleton({ rows = 6, avatar = false }: { rows?: number; avatar?: boolean }) {
  return (
    <div className="grid grid-cols-1">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex min-h-16 items-center gap-3 py-3">
          {avatar ? <Skeleton className="size-10 shrink-0 rounded-full" /> : null}
          <div className="grid flex-1 gap-2">
            <Skeleton className="h-4 w-48 max-w-full" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}
