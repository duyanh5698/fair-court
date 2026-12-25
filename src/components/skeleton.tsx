import { headerRoom } from "@/components/header-tools";
import { cn } from "@/lib/utils";

/** Grey block standing in for content that is still loading */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-foreground/7", className)} />;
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

/** Page heading: `context` for the small line above the title, `action` for the button under it, then the real tab bar if the page has one. */
export function HeaderSkeleton({ context = false, action = false, tabs }: { context?: boolean; action?: boolean; tabs?: React.ReactNode }) {
  return (
    <div>
      {/* As tall as the lines of PageHeader, so nothing below moves when the page arrives */}
      <div className={cn("flex flex-col justify-center", headerRoom)}>
        {context ? <div className="flex h-5 items-center"><Skeleton className="h-3.5 w-28" /></div> : null}
        <div className="flex h-[1.95rem] items-center sm:h-[2.4375rem]"><Skeleton className="h-7 w-56 max-w-full" /></div>
      </div>
      {tabs || action ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-5">
          {tabs}
          {action ? <Skeleton className="h-12 w-36 rounded-full" /> : null}
        </div>
      ) : null}
    </div>
  );
}

/** The same white card the real content sits on */
export function CardSkeleton({ title = false, className, children }: { title?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("rounded-3xl bg-card p-5 shadow-card sm:p-6", className)}>
      {title ? <div className="mb-4 border-b border-dashed border-input pb-3"><Skeleton className="h-6 w-44 max-w-full" /></div> : null}
      {children}
    </div>
  );
}

/** A stat card: the icon disc, two lines beside it, a rule and the smaller facts */
export function StatSkeleton() {
  return (
    <div className="rounded-3xl bg-card p-5 shadow-card">
      <div className="flex items-center gap-4">
        <Skeleton className="size-14 shrink-0 rounded-full" />
        <div className="grid flex-1 gap-2.5">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-7 w-36 max-w-full" />
        </div>
      </div>
      <div className="mt-4 flex gap-6 border-t pt-3">
        <Skeleton className="h-9 w-16" />
        <Skeleton className="h-9 w-20" />
      </div>
    </div>
  );
}

/** Rows of a list: two lines of text on the left, one short value on the right; `avatar` for people. */
export function RowsSkeleton({ rows = 6, avatar = false, className }: { rows?: number; avatar?: boolean; className?: string }) {
  return (
    <div className={cn("grid grid-cols-1", className)}>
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
