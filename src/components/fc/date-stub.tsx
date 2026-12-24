import { weekdayDate } from "@/lib/fc-format";
import { cn } from "@/lib/utils";

/** A leaf off a wall calendar: the weekday on its strip, the day of the month large below. */
export function DateStub({ iso, className }: { iso: string; className?: string }) {
  const label = weekdayDate(iso);
  return (
    <span className={cn("flex w-13 shrink-0 flex-col overflow-hidden rounded-xl bg-tile text-center leading-none", className)}>
      <span className="sr-only">{label}</span>
      <span aria-hidden className="bg-foreground/7 py-1 text-xs font-medium text-muted-foreground">
        {label.split(" ")[0]}
      </span>
      <span aria-hidden className="fc-numeral py-1.5 text-[1.375rem]">
        {iso.slice(8, 10)}
      </span>
    </span>
  );
}
