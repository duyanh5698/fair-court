"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { vi } from "react-day-picker/locale";

import { usePopupDirty } from "@/components/fc/popup-dialog";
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
  invalid?: boolean;
  describedBy?: string;
  onChange?: (iso: string) => void;
  className?: string;
};

export function DatePicker({ id, name, defaultValue, invalid, describedBy, onChange, className }: DatePickerProps) {
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const markDirty = usePopupDirty();
  const selected = value ? fromIso(value) : undefined;
  const today = todayInVietnam();

  function pick(iso: string) {
    setValue(iso);
    onChange?.(iso);
    markDirty();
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
              "relative flex h-12 w-full items-center rounded-2xl border border-transparent bg-field px-4 text-left text-base transition-colors outline-none hover:border-input focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring data-invalid:border-destructive data-invalid:bg-negative-soft data-invalid:focus-visible:ring-destructive",
              !value && "text-muted-foreground",
              className,
              "pr-11",
            )}
          >
            <span className="flex-1 truncate tabular">
              {value ? `${dayLabel(value)}/${value.slice(0, 4)}` : "Chọn ngày"}
            </span>
            <CalendarDays className="absolute top-1/2 right-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
          </button>
        </PopoverTrigger>
        <PopoverContent
          aria-label="Chọn ngày"
          align="start"
          collisionPadding={12}
          className="max-h-(--radix-popover-content-available-height) w-auto gap-0 overflow-y-auto overscroll-contain p-0"
        >
          <Calendar
            mode="single"
            locale={vi}
            weekStartsOn={1}
            selected={selected}
            defaultMonth={selected}
            onSelect={(date) => date && pick(toIso(date))}
            className="p-3 [--cell-radius:9999px] [&_td_button]:rounded-full [--cell-size:--spacing(11)] md:[--cell-size:--spacing(9)] [@media(max-height:760px)]:[--cell-size:--spacing(9)] [@media(max-width:359px)]:[--cell-size:--spacing(9)] [@media(max-height:640px)]:p-2"
            classNames={{
              caption_label: "text-base font-medium capitalize",
              // Today in the accent colour rather than on a grey cell
              today: "[&_button]:font-medium [&_button]:text-primary",
            }}
          />
          <div className="sticky bottom-0 flex bg-popover px-3 pb-3">
            <button
              type="button"
              onClick={() => pick(today)}
              className="min-h-11 flex-1 rounded-full bg-muted px-4 text-sm font-medium transition-colors hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Hôm nay
            </button>
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}
