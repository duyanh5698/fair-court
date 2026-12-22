import { cn } from "@/lib/utils";

/** White card. On the grey panel its surface alone separates it; the dark theme adds a line */
export function Card({ children, className, tone = "card" }: { children: React.ReactNode; className?: string; tone?: "card" | "navy" }) {
  return (
    <section
      className={cn(
        "rounded-3xl border border-transparent p-5 sm:p-6",
        tone === "card" ? "bg-card text-card-foreground dark:border-border" : "bg-inverse text-white",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function SectionTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-heading text-xl font-bold">{children}</h2>
      {aside}
    </div>
  );
}
