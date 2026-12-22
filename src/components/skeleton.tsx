import { cn } from "@/lib/utils";

/** Grey block standing in for content that is still loading */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-foreground/8", className)} />;
}

/** Wrapper that tells screen readers the page is loading */
export function LoadingPage({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" className="grid gap-8">
      <span className="sr-only">Đang tải…</span>
      {children}
    </div>
  );
}

export function HeaderSkeleton() {
  return (
    <div className="grid gap-2">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-9 w-64 max-w-full" />
    </div>
  );
}
