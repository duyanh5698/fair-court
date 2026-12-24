"use client";

import { useState, type KeyboardEvent } from "react";
import { Clock } from "lucide-react";

import { usePopupDirty } from "@/components/fc/popup-dialog";
import { PickerAction, PickerActions, pickerCells, PickerPopover, type PickerProps } from "@/components/picker-popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const COLUMNS = 6;
const twoDigits = (n: number) => String(n).padStart(2, "0");
const HOURS = Array.from({ length: 24 }, (_, h) => twoDigits(h));
const MINUTES = Array.from({ length: 12 }, (_, i) => twoDigits(i * 5));
const STEP: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLUMNS, ArrowDown: COLUMNS };

type CellsProps = { label: string; options: string[]; value: string; disabled?: boolean; onPick: (option: string) => void };

/** Round cells in rows, like the days of the calendar. One tab stop; the arrow keys move between cells. */
function Cells({ label, options, value, disabled, onPick }: CellsProps) {
  const [focused, setFocused] = useState<number | null>(null);
  const tabStop = focused ?? Math.max(0, options.indexOf(value));

  function move(event: KeyboardEvent<HTMLDivElement>) {
    const step = STEP[event.key];
    if (!step) return;
    event.preventDefault();
    (event.currentTarget.children[tabStop + step] as HTMLElement | undefined)?.focus();
  }

  return (
    <div>
      <p aria-hidden className="mb-1 px-2.5 text-[0.8rem] text-muted-foreground">{label}</p>
      <div role="group" aria-label={label} onKeyDown={move} className="grid w-fit grid-cols-6 gap-y-1 md:gap-x-2">
        {options.map((option, i) => (
          <Button
            key={option}
            type="button"
            variant="ghost"
            size="icon"
            disabled={disabled}
            aria-pressed={option === value}
            aria-label={`${option} ${label.toLowerCase()}`}
            tabIndex={i === tabStop ? 0 : -1}
            onFocus={() => setFocused(i)}
            onClick={() => onPick(option)}
            className="size-(--cell-size) rounded-[10px] border-0 leading-none font-normal tabular aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary aria-pressed:hover:text-primary-foreground"
          >
            {option}
          </Button>
        ))}
      </div>
    </div>
  );
}

/** The time field's counterpart of the calendar. The value is submitted as HH:MM, or empty. */
export function TimePicker({ defaultValue, align, ...field }: PickerProps & { align?: "start" | "end" }) {
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const markDirty = usePopupDirty();
  const [hour = "", minute = ""] = value.split(":");

  function change(next: string, close: boolean) {
    setValue(next);
    markDirty();
    if (close) setOpen(false);
  }

  return (
    <PickerPopover {...field} value={value} text={value} placeholder="Chọn giờ" icon={Clock} align={align} open={open} onOpenChange={setOpen}>
      <div className={cn("grid gap-3 p-3 [@media(max-height:640px)]:gap-2 [@media(max-height:640px)]:p-2", pickerCells)}>
        {/* The hour comes first and is a full time by itself; the minute finishes the choice */}
        <Cells label="Giờ" options={HOURS} value={hour} onPick={(h) => change(`${h}:${minute || "00"}`, false)} />
        <Cells label="Phút" options={MINUTES} value={minute} disabled={!hour} onPick={(m) => change(`${hour}:${m}`, true)} />
      </div>
      <PickerActions>
        <PickerAction disabled={!value} onClick={() => change("", true)}>Xoá giờ</PickerAction>
        <PickerAction onClick={() => setOpen(false)}>Xong</PickerAction>
      </PickerActions>
    </PickerPopover>
  );
}
