import { cn } from "@/lib/utils";

/** A list on a card: rows apart by one line, no box around each. */
export function RowList({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul className={cn("grid grid-cols-1 divide-y", className)} {...props} />;
}

export function Row({ className, ...props }: React.ComponentProps<"li">) {
  return <li className={cn("flex min-h-14 items-center gap-3 py-3 first:pt-0 last:pb-0", className)} {...props} />;
}
