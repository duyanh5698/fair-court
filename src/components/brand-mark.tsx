import { cn } from "@/lib/utils";

/**
 * The app's mark: a badminton court from above, as the lines really run. The net across the middle, a short
 * service line on each side of it, and a centre line that stops at them.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-solid text-solid-foreground", className)}>
      <svg viewBox="0 0 24 24" className="size-[62%]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5.5" y="2" width="13" height="20" rx="1.6" />
        <path d="M5.5 12h13M5.5 8h13M5.5 16h13M12 2v6M12 16v6" />
      </svg>
    </span>
  );
}

/** Mark and name together, as the way home at the top of every frame */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandMark />
      <span className="fc-display text-xl tracking-[0.01em]">Fair Court</span>
    </span>
  );
}
