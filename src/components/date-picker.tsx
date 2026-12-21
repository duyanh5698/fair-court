"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { vi } from "react-day-picker/locale";

import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { dayLabel, todayInVietnam } from "@/lib/dates";
import { cn } from "@/lib/utils";

/** "2026-11-14" → local Date at midnight (no time-zone shift) */
function fromIso(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toIso(date: Date): string {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${mm}-${dd}`;
}

type DatePickerProps = {
  id: string;
  /** Form field name; the value is submitted as YYYY-MM-DD */
  name: string;
  defaultValue: string;
  /** Trip days are emphasised and offered as a shortcut */
  tripStart?: string;
  tripEnd?: string;
  invalid?: boolean;
  describedBy?: string;
  onChange?: (iso: string) => void;
};

export function DatePicker({ id, name, defaultValue, tripStart, tripEnd, invalid, describedBy, onChange }: DatePickerProps) {
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const selected = value ? fromIso(value) : undefined;
  const today = todayInVietnam();

  function pick(iso: string) {
    setValue(iso);
    onChange?.(iso);
    setOpen(false);
  }

  return (
    <>
      <input type="hidden" name={name} value={value} />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            data-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={cn(
              "flex h-11 w-full items-center gap-3 rounded-lg border border-input bg-card px-3 text-left text-base transition-colors outline-none hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-invalid:border-destructive",
              !value && "text-muted-foreground",
            )}
          >
            <CalendarDays className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            <span className="flex-1 truncate tabular">
              {value ? `${dayLabel(value)}/${value.slice(0, 4)}` : "Chọn ngày"}
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          collisionPadding={12}
          className="max-h-(--radix-popover-content-available-height) w-auto gap-0 overflow-y-auto overscroll-contain p-0"
        >
          <Calendar
            mode="single"
            locale={vi}
            weekStartsOn={1}
            selected={selected}
            defaultMonth={selected ?? (tripStart ? fromIso(tripStart) : undefined)}
            onSelect={(date) => date && pick(toIso(date))}
            // Trip days form one mint band (rounded at its ends and at week edges); the pick is a green dot
            modifiers={
              tripStart && tripEnd && tripStart <= tripEnd
                ? { trip: { from: fromIso(tripStart), to: fromIso(tripEnd) }, tripStart: fromIso(tripStart), tripEnd: fromIso(tripEnd) }
                : undefined
            }
            modifiersClassNames={{
              trip: "rounded-none bg-brand-soft first:rounded-l-full last:rounded-r-full [&_button]:font-semibold [&_button]:text-foreground",
              tripStart: "rounded-l-full",
              tripEnd: "rounded-r-full",
            }}
            className="p-3 [--cell-radius:9999px] [&_td_button]:rounded-full [--cell-size:--spacing(11)] md:[--cell-size:--spacing(9)] [@media(max-height:960px)]:[--cell-size:--spacing(9)] [@media(max-height:640px)]:p-2"
            classNames={{
              caption_label: "text-base font-semibold capitalize",
              // Today as a green ring around the number rather than a grey cell
              today: "[&_button]:ring-1 [&_button]:ring-brand [&_button]:ring-inset",
            }}
          />
          <div className="sticky bottom-0 flex flex-wrap gap-1 border-t bg-popover px-2 py-2">
            <button
              type="button"
              onClick={() => pick(today)}
              className="min-h-10 rounded-md px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Hôm nay
            </button>
            {tripStart && tripStart !== today && (
              <button
                type="button"
                onClick={() => pick(tripStart)}
                className="min-h-10 rounded-md px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                Ngày đầu chuyến
              </button>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}
