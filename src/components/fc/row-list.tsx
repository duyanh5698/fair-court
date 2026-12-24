import { cn } from "@/lib/utils";

/** A list on a card: rows apart by one line, no box around each. */
export function RowList({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul className={cn("grid grid-cols-1 divide-y", className)} {...props} />;
}

export function Row({ className, ...props }: React.ComponentProps<"li">) {
  return <li className={cn("flex min-h-14 items-center gap-3 py-3 first:pt-0 last:pb-0", className)} {...props} />;
}

/** A row that opens something: the whole line is pressed, an arrow in the interface colour says so */
export const rowLink =
  "group/row transition-colors hover:bg-brand-soft/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset";
export const rowArrow = "size-5 shrink-0 text-primary transition-transform group-hover/row:translate-x-0.5";
