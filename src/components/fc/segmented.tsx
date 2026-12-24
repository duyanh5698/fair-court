import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

type Props = Pick<React.ComponentProps<"input">, "name"> & {
  legend: string;
  /** Show the legend above the control; otherwise only screen readers get it */
  showLegend?: boolean;
  options: { value: string; label: string }[];
  /** Uncontrolled start value, or `value` with `onChange` */
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  /** Classes for the track, e.g. how many columns on phones */
  className?: string;
};

/** One choice out of a few: a tile each, the chosen one tinted with a round tick at its corner. As tall as a form field, so it lines up beside one. */
export function Segmented({ name, legend, showLegend = false, options, defaultValue, value, onChange, className }: Props) {
  return (
    <fieldset className="min-w-0">
      <legend className={showLegend ? "mb-2.5 text-sm font-bold" : "sr-only"}>{legend}</legend>
      <div className={cn("grid auto-cols-fr grid-flow-col gap-2.5", className)}>
        {options.map((o) => (
          <label
            key={o.value}
            className="group/opt relative flex min-h-15 cursor-pointer items-center justify-center rounded-xl border border-input bg-field px-3 text-center leading-snug transition-colors hover:border-foreground/45 has-checked:border-primary has-checked:bg-brand-soft has-checked:font-semibold has-checked:text-accent-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background"
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              className="sr-only"
              {...(onChange ? { checked: value === o.value, onChange: () => onChange(o.value) } : { defaultChecked: defaultValue === o.value })}
            />
            <span aria-hidden className="absolute -top-2 -left-2 hidden size-5.5 items-center justify-center rounded-full bg-solid text-solid-foreground ring-2 ring-card group-has-checked/opt:flex">
              <Check className="size-3.5" strokeWidth={3.5} />
            </span>
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
