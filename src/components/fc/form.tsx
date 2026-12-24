"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";

import { DatePicker } from "@/components/date-picker";
import { usePopupClose } from "@/components/fc/popup-dialog";
import { SubmitButton, useToastActionState } from "@/components/form-parts";
import { FormSelect } from "@/components/form-select";
import { PinCodeInput } from "@/components/pin-code-input";
import { TimePicker } from "@/components/time-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ActionState } from "@/lib/action-state";
import { fieldLabel } from "@/lib/field";
import { cn } from "@/lib/utils";

type Errors = Record<string, string>;
const NO_ERRORS: Errors = {};
const ErrorsContext = createContext<Errors>(NO_ERRORS);

type FcFormProps = {
  id?: string;
  /** A server action bound on the server (e.g. createSession.bind(null, slug, ym)) */
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  className?: string;
  children?: ReactNode;
  submitLabel?: string;
  pendingLabel?: string;
  /** Hide the submit button (for forms with their own buttons) */
  noSubmit?: boolean;
  /** Close the popup around this form once it is saved */
  closePopup?: boolean;
  /** Never clear the fields after saving (forms whose fields are controlled by state) */
  keepValues?: boolean;
};

/** Form bound to a server action: toasts the result, shows field errors next to each field. */
export function FcForm({ id, action, className, children, submitLabel = "Lưu", pendingLabel, noSubmit, closePopup, keepValues }: FcFormProps) {
  const closeAround = usePopupClose();
  const last = useRef<ActionState>(undefined);
  const form = useRef<HTMLFormElement>(null);
  const [state, formAction] = useToastActionState(async (previous, formData) => {
    const result = await action(previous, formData);
    last.current = result;
    if (closePopup && result?.success) closeAround?.();
    return result;
  }, { toastError: false });
  // A long form may be saved from its bottom: bring the problem into view
  useEffect(() => {
    if (state?.fieldErrors) form.current?.querySelector<HTMLElement>("[aria-invalid=true], [data-invalid=true]")?.focus();
    else if (state?.error) form.current?.querySelector("[role=alert]")?.scrollIntoView({ block: "center" });
  }, [state]);
  return (
    <ErrorsContext.Provider value={state?.fieldErrors ?? NO_ERRORS}>
      <form
        ref={form}
        id={id}
        action={formAction}
        // React clears a form after its action runs. Let it only once the entry is saved, never on an error.
        // Caught on the way down: Radix selects listen on the form itself and would jump back to their first value.
        onResetCapture={(event) => {
          if (keepValues || !last.current?.success) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        className={cn("grid grid-cols-1 gap-5", className)}
      >
        {state?.error ? (
          <p role="alert" className="rounded-xl border border-dashed border-negative bg-negative-soft px-4 py-3 text-sm font-semibold text-destructive">
            {state.error}
          </p>
        ) : null}
        {children}
        {noSubmit ? null : (
          <FormActions sticky={closePopup}>
            <SubmitButton pendingLabel={pendingLabel}>{submitLabel}</SubmitButton>
          </FormActions>
        )}
      </form>
    </ErrorsContext.Provider>
  );
}

/**
 * The buttons that end a form. With `sticky` they are the foot of the popup around the form: under a line, at the
 * right, in reach while the fields scroll, with "Huỷ" beside them. `aside` is for undoing or deleting, away from the rest.
 */
export function FormActions({ sticky = false, aside, children }: { sticky?: boolean; aside?: ReactNode; children: ReactNode }) {
  const closeAround = usePopupClose();
  const foot = sticky && closeAround !== null;
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-3 [--button-radius:10px]",
        closeAround && "*:data-[slot=button]:max-sm:flex-1 sm:justify-end",
        foot &&
          "sticky -bottom-5 z-20 -mx-5 mt-1 -mb-5 bg-popup px-5 pt-4 pb-5 before:absolute before:inset-x-3 before:top-0 before:h-px before:bg-border sm:-bottom-7 sm:-mx-9 sm:-mb-7 sm:px-9 sm:pt-5 sm:pb-7 sm:before:inset-x-5 sm:*:data-[slot=button]:min-w-36",
      )}
    >
      {/* Its label may grow ("Xoá cả điểm danh…?"): it wraps in its own room, so nothing moves away from the pointer */}
      {aside ? <div className="max-sm:order-last max-sm:w-full max-sm:*:w-full sm:min-w-0 sm:flex-1 sm:*:max-w-full sm:*:leading-tight sm:*:whitespace-normal">{aside}</div> : null}
      {children}
      {foot ? (
        <Button type="button" size="touch" variant="neutral" onClick={closeAround}>
          Huỷ
        </Button>
      ) : null}
    </div>
  );
}

export function useFieldErrors() {
  return useContext(ErrorsContext);
}

type FieldProps = {
  /** The control's id; it defaults to the field name */
  id?: string;
  name: string;
  label: string;
  hint?: string;
  /** Says beside the label that it cannot stay empty. Only words: the server does the checking. */
  required?: boolean;
  children: ReactNode;
};

/** The label, its control under it, then the hint or the error. */
export function Field({ id, name, label, hint, required, children }: FieldProps) {
  const error = useFieldErrors()[name];
  const controlId = id ?? name;
  return (
    <div className="@container min-w-0">
      <label htmlFor={controlId} className={fieldLabel}>
        {label}
        {required ? (
          <span className="ml-2 text-[0.8125rem] whitespace-nowrap text-destructive">
            <span aria-hidden>*</span> <span className="@max-[10rem]:sr-only">Bắt buộc</span>
          </span>
        ) : null}
      </label>
      <div className="relative">{children}</div>
      {hint && !error ? <p id={`${controlId}-hint`} className="mt-1.5 text-xs text-muted-foreground">{hint}</p> : null}
      {error ? (
        <p id={`${controlId}-error`} role="alert" className="mt-1.5 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Id and error wiring shared by the fields below. The id is unique, so several forms can share a page. */
function useField(name: string, hint?: string) {
  const id = useId();
  const error = useFieldErrors()[name];
  return { id, invalid: !!error, describedBy: error ? `${id}-error` : hint ? `${id}-hint` : undefined };
}

export function TextField(props: React.ComponentProps<typeof Input> & { name: string; label: string; hint?: string }) {
  // `required` stays out of the input: the browser would stop the form with its own message before ours
  const { label, hint, required, ...input } = props;
  const { id, invalid, describedBy } = useField(props.name, hint);
  return (
    <Field id={id} name={props.name} label={label} hint={hint} required={required}>
      <Input {...input} id={id} aria-invalid={invalid || undefined} aria-describedby={describedBy} />
    </Field>
  );
}

type SelectFieldProps = Pick<React.ComponentProps<typeof FormSelect>, "name" | "options" | "defaultValue" | "placeholder"> & { label: string; hint?: string; required?: boolean };

export function SelectField({ label, hint, required, ...select }: SelectFieldProps) {
  const field = useField(select.name, hint);
  return (
    <Field id={field.id} name={select.name} label={label} hint={hint} required={required}>
      <FormSelect {...select} {...field} />
    </Field>
  );
}

export function DateField({ name, label, defaultValue, required }: { name: string; label: string; defaultValue: string; required?: boolean }) {
  const field = useField(name);
  return (
    <Field id={field.id} name={name} label={label} required={required}>
      <DatePicker name={name} defaultValue={defaultValue} {...field} />
    </Field>
  );
}

function TimeField({ name, label, defaultValue, required, align }: { name: string; label: string; defaultValue: string; required?: boolean; align?: "end" }) {
  const field = useField(name);
  return (
    <Field id={field.id} name={name} label={label} required={required}>
      <TimePicker name={name} defaultValue={defaultValue} align={align} {...field} />
    </Field>
  );
}

/** Start and end of play, side by side */
export function TimeFields({ start, end, required }: { start: string; end: string; /** The start cannot stay empty; the end always can */ required?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <TimeField name="startTime" label="Giờ bắt đầu" defaultValue={start} required={required} />
      <TimeField name="endTime" label="Giờ kết thúc" defaultValue={end} align="end" />
    </div>
  );
}

/** One of two states as a switch, the state in words beside it. Sent as "1" or "0". */
export function SwitchField({ name, label, on, off, defaultOn }: { name: string; label: string; on: string; off: string; defaultOn: boolean }) {
  const id = useId();
  const [checked, setChecked] = useState(defaultOn);
  return (
    <div>
      <label htmlFor={id} className={fieldLabel}>{label}</label>
      <input type="hidden" name={name} value={checked ? "1" : "0"} />
      <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3">
        <input id={id} type="checkbox" role="switch" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="peer sr-only" />
        <span
          aria-hidden
          className="relative h-7 w-13 rounded-full bg-foreground/45 transition-colors after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-field after:transition-transform peer-checked:bg-primary peer-checked:after:translate-x-6 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring"
        />
        <span aria-hidden>{checked ? on : off}</span>
      </label>
    </div>
  );
}

/** A value the page already knows, so nobody has to choose it. If the server refuses it, the reason still shows. */
export function FixedField({ name, value }: { name: string; value: string }) {
  const error = useFieldErrors()[name];
  return (
    <>
      <input type="hidden" name={name} value={value} />
      {error ? (
        <p role="alert" tabIndex={-1} data-invalid="true" className="rounded-xl border border-dashed border-negative bg-negative-soft px-4 py-3 text-sm font-semibold text-destructive outline-none">
          {error}
        </p>
      ) : null}
    </>
  );
}

/** Six-digit code that submits its form once complete; a wrong code clears the boxes for another try. The page around it says which code. */
export function PinField({ name, label }: { name: string; label: string }) {
  const errors = useFieldErrors();
  const box = useRef<HTMLDivElement>(null);
  const errorId = useId();
  const [seen, setSeen] = useState(errors);
  const [round, setRound] = useState(0);
  if (errors !== seen) {
    setSeen(errors);
    if (errors[name]) setRound(round + 1);
  }
  return (
    <div ref={box} className="grid min-w-0 grid-cols-1 gap-2">
      <PinCodeInput
        key={round}
        name={name}
        label={label}
        autoFocus
        invalid={!!errors[name]}
        describedBy={errors[name] ? errorId : undefined}
        onComplete={() => box.current?.closest("form")?.requestSubmit()}
      />
      {errors[name] ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {errors[name]}
        </p>
      ) : null}
    </div>
  );
}
