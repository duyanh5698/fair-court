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
            "w-full",
            className,
            // The arrow sits in the middle of the tile, not on the line of the value
            "relative pr-11 data-[size=default]:h-15 *:data-[slot=select-value]:block *:data-[slot=select-value]:truncate [&>svg]:absolute [&>svg]:top-1/2 [&>svg]:right-4 [&>svg]:size-5 [&>svg]:-translate-y-1/2",
          )}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent position="popper" sideOffset={6} className="w-(--radix-select-trigger-width) p-1.5">
          {options.map((o) => (
            <SelectItem
              key={o.value || EMPTY}
              value={o.value === "" ? EMPTY : o.value}
              className="min-h-11 rounded-2xl py-2 pr-9 pl-3.5 text-base focus:bg-muted focus:text-foreground *:[span]:last:block *:[span]:last:wrap-anywhere"
            >
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}
