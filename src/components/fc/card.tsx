import { cn } from "@/lib/utils";

/** A white sheet on the paper-grey page, told apart by one hairline. */
export function Card({ id, children, className }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("rounded-3xl bg-card p-5 text-card-foreground shadow-card sm:p-6", className)}>
      {children}
    </section>
  );
}

export function SectionTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h2 className="fc-title text-lg">{children}</h2>
      {aside}
    </div>
  );
}
