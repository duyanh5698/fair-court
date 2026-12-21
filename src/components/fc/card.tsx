import { cn } from "@/lib/utils";

/** White rounded card (MASTER.md §1: cards replace dividing lines) */
export function Card({ children, className, tone = "card" }: { children: React.ReactNode; className?: string; tone?: "card" | "navy" }) {
  return (
    <section
      className={cn(
        "rounded-[26px] border p-5 sm:p-6",
        tone === "card" ? "bg-card text-card-foreground" : "border-transparent bg-inverse text-white",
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
