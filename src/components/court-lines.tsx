import { cn } from "@/lib/utils";

/** A badminton court seen from above (6.1 m × 13.4 m, drawn to scale), tilted so it runs off the panel. */
export function CourtLines({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 610 1340"
      className={cn("absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-[24deg]", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="7"
    >
      <rect x="4" y="4" width="602" height="1332" className="fill-white/40 dark:fill-white/5" />
      {/* Singles side lines, long service lines, short service lines, centre lines */}
      <path d="M46 4V1336M564 4V1336M4 76H606M4 1264H606M4 472H606M4 868H606M305 4V472M305 868V1336" />
      {/* Net */}
      <path d="M-24 670H634" strokeWidth="14" strokeDasharray="14 8" />
    </svg>
  );
}
