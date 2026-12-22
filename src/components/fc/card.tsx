import { cn } from "@/lib/utils";

/** One step lighter than the page; no line around it. Fields on it take the page's grey so they stay visible. */
export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <section
      className={cn(
        "rounded-3xl bg-card p-5 text-card-foreground shadow-card [--field:var(--muted)] sm:p-7",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function SectionTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-xl tracking-tight">{children}</h2>
      {aside}
    </div>
  );
}
