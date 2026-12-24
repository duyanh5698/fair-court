"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { vi } from "react-day-picker/locale";

import { usePopupDirty } from "@/components/fc/popup-dialog";
import { PickerAction, PickerActions, pickerCells, PickerPopover, type PickerProps } from "@/components/picker-popover";
import { Calendar } from "@/components/ui/calendar";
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

/** The value is submitted as YYYY-MM-DD */
export function DatePicker({ defaultValue, onChange, ...field }: PickerProps & { onChange?: (iso: string) => void }) {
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
    <PickerPopover
      {...field}
      value={value}
      text={value ? `${dayLabel(value)}/${value.slice(0, 4)}` : ""}
      placeholder="Chọn ngày"
      icon={CalendarDays}
      open={open}
      onOpenChange={setOpen}
    >
      <Calendar
        mode="single"
        locale={vi}
        weekStartsOn={1}
        selected={selected}
        defaultMonth={selected}
        onSelect={(date) => date && pick(toIso(date))}
        className={cn("p-3 [--cell-radius:9999px] [&_td_button]:rounded-full [@media(max-height:640px)]:p-2", pickerCells)}
        classNames={{
          caption_label: "text-base font-semibold capitalize",
          // Today in the accent colour rather than on a grey cell
          today: "[&_button]:font-bold [&_button]:text-primary",
        }}
      />
      <PickerActions>
        <PickerAction onClick={() => pick(today)}>Hôm nay</PickerAction>
      </PickerActions>
    </PickerPopover>
  );
}
