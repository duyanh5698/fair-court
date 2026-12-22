"use client";

import { useState } from "react";

import { usePopupDirty } from "@/components/fc/popup-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** Radix items cannot use "" as a value, so an empty option travels under this key */
const EMPTY = "__empty__";

type FormSelectProps = {
  id: string;
  /** Form field name; the chosen value is submitted through a hidden input */
  name: string;
  options: { value: string; label: string }[];
  defaultValue?: string;
  invalid?: boolean;
  describedBy?: string;
  placeholder?: string;
  className?: string;
};

/** App-styled replacement for <select>: opens as a rounded list below the field instead of the browser's menu. */
export function FormSelect({ id, name, options, defaultValue = "", invalid, describedBy, placeholder, className }: FormSelectProps) {
  const [value, setValue] = useState(defaultValue);
  const markDirty = usePopupDirty();
  const hasEmptyOption = options.some((o) => o.value === "");
  return (
    <>
      <input type="hidden" name={name} value={value} />
      <Select
        value={value === "" && hasEmptyOption ? EMPTY : value}
        onValueChange={(v) => {
          setValue(v === EMPTY ? "" : v);
          markDirty();
        }}
      >
        <SelectTrigger
          id={id}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(
            "h-11 w-full rounded-lg bg-card px-3 text-base data-[size=default]:h-11 [&_svg:not([class*='size-'])]:size-5",
            className,
          )}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent position="popper" sideOffset={6} className="rounded-2xl p-1">
          {options.map((o) => (
            <SelectItem
              key={o.value || EMPTY}
              value={o.value === "" ? EMPTY : o.value}
              className="min-h-11 rounded-xl px-3 text-base focus:bg-brand-soft focus:text-foreground"
            >
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}
