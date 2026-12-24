import { cn } from "@/lib/utils";

/**
 * A badminton court seen from above, lying on its side (13.4 m × 6.1 m, drawn to scale). It goes on a panel in the
 * interface colour, as the lines go on a court mat, and is sized to run off the panel's edges.
 */
export function CourtLines({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1340 610"
      className={cn("pointer-events-none absolute top-1/2 left-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 text-white/30", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="6"
    >
      <rect x="4" y="4" width="1332" height="602" />
      {/* Singles side lines, long service lines, short service lines, centre lines */}
      <path d="M4 46H1336M4 564H1336M76 4V606M1264 4V606M472 4V606M868 4V606M4 305H472M868 305H1336" />
      {/* Net */}
      <path d="M670 -22V632" strokeWidth="10" strokeDasharray="12 9" />
    </svg>
  );
}

/** The panel the court lies on: flat, in the interface colour, white text on it. */
export function CourtMat({ className, children, lines }: { className?: string; children?: React.ReactNode; /** Size and place of the court on the panel */ lines?: string }) {
  return (
    <div className={cn("relative isolate overflow-hidden bg-brand-deep text-white", className)}>
      <CourtLines className={cn("-z-10", lines)} />
      {children}
    </div>
  );
}
