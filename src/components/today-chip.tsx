"use client";

import { useSyncExternalStore } from "react";
import { CalendarDays } from "lucide-react";

import { dayLabel, todayInVietnam } from "@/lib/dates";
import { cn } from "@/lib/utils";

/** The date can turn over while a page stays open: look again every minute */
function everyMinute(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

/**
 * Today's date in Vietnam, on a white chip in a frame's header. Read on the device, so a page that was
 * built earlier never shows an old day; until then the chip keeps its width.
 */
export function TodayChip({ className }: { className?: string }) {
  const iso = useSyncExternalStore(everyMinute, todayInVietnam, () => null);
  const [weekday, day] = iso ? dayLabel(iso).split(", ") : ["", ""];
  return (
    <p className={cn("inline-flex h-12 min-w-52 items-center gap-2.5 rounded-full bg-card pr-5 pl-4 shadow-card", className)}>
      <CalendarDays className="size-5 shrink-0 text-primary" aria-hidden />
      {iso ? (
        <span className="leading-tight">
          <span className="block text-[0.9375rem] font-semibold">{day}/{iso.slice(0, 4)}</span>
          <span className="block text-xs text-muted-foreground">{weekday}</span>
        </span>
      ) : null}
    </p>
  );
}
