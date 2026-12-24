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

/** One choice out of a few: a washed track with a white key on the chosen one. As tall as a form field, so it lines up beside one. */
export function Segmented({ name, legend, showLegend = false, options, defaultValue, value, onChange, className }: Props) {
  return (
    <fieldset className="min-w-0">
      <legend className={showLegend ? "mb-2 text-sm font-medium" : "sr-only"}>{legend}</legend>
      <div className={cn("grid min-h-15 auto-cols-fr grid-flow-col gap-1 rounded-xl bg-field p-1.5", className)}>
        {options.map((o) => (
          <label
            key={o.value}
            className="relative flex min-h-11 cursor-pointer items-center justify-center rounded-lg px-3 text-center text-muted-foreground transition-colors hover:text-foreground has-checked:bg-thumb has-checked:font-medium has-checked:text-foreground has-checked:shadow-thumb has-focus-visible:ring-2 has-focus-visible:ring-ring"
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              className="sr-only"
              {...(onChange ? { checked: value === o.value, onChange: () => onChange(o.value) } : { defaultChecked: defaultValue === o.value })}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
