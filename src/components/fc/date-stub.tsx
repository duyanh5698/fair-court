import { weekdayDate } from "@/lib/fc-format";
import { cn } from "@/lib/utils";

/** One day as a cell of a week: the weekday above, the day of the month large below. Today's cell is cream with red words. */
export function DateStub({ iso, today, className }: { iso: string; /** Today's date, to mark the cell when it is this one */ today?: string; className?: string }) {
  const label = weekdayDate(iso);
  const isToday = today === iso;
  return (
    <span className={cn("flex w-14 shrink-0 flex-col items-center rounded-xl py-1.5 leading-none", isToday ? "bg-today text-negative" : "bg-brand-soft text-accent-foreground", className)}>
      <span className="sr-only">{isToday ? `${label} (hôm nay)` : label}</span>
      <span aria-hidden className="text-xs font-bold">
        {label.split(" ")[0]}
      </span>
      <span aria-hidden className="fc-numeral mt-1 text-[1.375rem]">
        {iso.slice(8, 10)}
      </span>
    </span>
  );
}
