import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/** A white card on the pale page, lifted by one soft shade. */
export function Card({ id, children, className }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("rounded-3xl bg-card p-5 text-card-foreground shadow-card sm:p-6", className)}>
      {children}
    </section>
  );
}

/** What a card or a part of a page is called, with a dashed rule under it. */
export function SectionTitle({ children, aside, icon: Icon, className }: { children: React.ReactNode; aside?: React.ReactNode; icon?: LucideIcon; className?: string }) {
  return (
    <div className={cn("mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-dashed border-input pb-3", className)}>
      <h2 className="fc-title flex min-w-0 items-center gap-2.5 text-lg">
        {Icon ? <Icon className="size-5 shrink-0 text-primary" aria-hidden /> : null}
        {children}
      </h2>
      {aside}
    </div>
  );
}

/** A heading inside a card, under its section title */
export function SubTitle({ children, aside, className }: { children: React.ReactNode; aside?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2", className)}>
      <h3 className="flex items-center gap-2.5 font-bold before:h-4 before:w-1 before:rounded-full before:bg-solid">{children}</h3>
      {aside}
    </div>
  );
}
