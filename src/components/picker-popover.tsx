"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/** What the date and time pickers both take */
export type PickerProps = {
  id: string;
  /** Form field name */
  name: string;
  defaultValue: string;
  invalid?: boolean;
  describedBy?: string;
  className?: string;
};

type PickerPopoverProps = Omit<PickerProps, "defaultValue"> & {
  /** Submitted with the form */
  value: string;
  /** The value as people read it */
  text: string;
  /** Shown while empty; also names the popover */
  placeholder: string;
  icon: LucideIcon;
  align?: "start" | "end";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
};

/** Size of the round cells in a picker: a full touch target on phones, smaller with a mouse or on a small screen */
export const pickerCells =
  "[--cell-size:--spacing(11)] md:[--cell-size:--spacing(9)] [@media(max-height:760px)]:[--cell-size:--spacing(9)] [@media(max-width:359px)]:[--cell-size:--spacing(9)]";

/** A form field that opens a popover to choose its value. The date and time pickers share it, so they look and behave alike. */
export function PickerPopover({ id, name, value, text, placeholder, icon: Icon, align = "start", invalid, describedBy, className, open, onOpenChange, children }: PickerPopoverProps) {
  const valueId = `${id}-value`;
  return (
    <>
      <input type="hidden" name={name} value={value} />
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            data-invalid={invalid || undefined}
            // The field's label names the button, which hides its text from screen readers
            aria-describedby={cn(valueId, describedBy)}
            className={cn(
              "relative flex h-12 w-full items-center rounded-xl border border-transparent bg-field px-3.5 text-left text-base transition-[background-color,border-color,box-shadow] outline-none hover:border-input focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 data-invalid:border-destructive data-invalid:bg-negative-soft data-invalid:focus-visible:ring-destructive/25",
              !value && "text-muted-foreground",
              className,
              "pr-11",
            )}
          >
            <span id={valueId} className="flex-1 truncate tabular">
              {value ? text : placeholder}
            </span>
            <Icon className="absolute top-1/2 right-3.5 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
          </button>
        </PopoverTrigger>
        <PopoverContent
          aria-label={placeholder}
          align={align}
          collisionPadding={12}
          className="max-h-(--radix-popover-content-available-height) w-auto gap-0 overflow-y-auto overscroll-contain p-0"
        >
          {children}
        </PopoverContent>
      </Popover>
    </>
  );
}

/** Buttons at the bottom of a picker, in reach while the rest scrolls */
export function PickerActions({ children }: { children: ReactNode }) {
  return <div className="sticky bottom-0 z-20 flex gap-2 bg-popover px-3 pb-3">{children}</div>;
}

export function PickerAction(props: Omit<React.ComponentProps<"button">, "type" | "className">) {
  return (
    <button
      {...props}
      type="button"
      className="min-h-11 flex-1 rounded-xl bg-muted px-4 text-sm font-medium transition-colors hover:bg-brand-soft dark:bg-foreground/10 dark:hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
    />
  );
}
