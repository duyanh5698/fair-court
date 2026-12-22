"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";

import { DatePicker } from "@/components/date-picker";
import { usePopupClose } from "@/components/fc/popup-dialog";
import { SubmitButton, useToastActionState } from "@/components/form-parts";
import { FormSelect } from "@/components/form-select";
import { PinCodeInput } from "@/components/pin-code-input";
import { Input } from "@/components/ui/input";
import type { ActionState } from "@/lib/action-state";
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
        className={cn("grid grid-cols-1 gap-4", className)}
      >
        {state?.error ? (
          <p role="alert" className="rounded-xl border border-destructive/30 bg-negative-soft px-4 py-3 text-sm text-destructive">
            {state.error}
          </p>
        ) : null}
        {children}
        {noSubmit ? null : (
          <div>
            <SubmitButton pendingLabel={pendingLabel}>{submitLabel}</SubmitButton>
          </div>
        )}
      </form>
    </ErrorsContext.Provider>
  );
}

export function useFieldErrors() {
  return useContext(ErrorsContext);
}

/** Label, hint and error around one control. `id` is the control's id; it defaults to the field name. */
export function Field({ id, name, label, hint, children }: { id?: string; name: string; label: string; hint?: string; children: ReactNode }) {
  const error = useFieldErrors()[name];
  const controlId = id ?? name;
  return (
    <div className="grid grid-cols-1 content-start gap-1.5">
      <label htmlFor={controlId} className="text-sm font-semibold text-foreground">
        {label}
      </label>
      {children}
      {hint && !error ? <p id={`${controlId}-hint`} className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? (
        <p id={`${controlId}-error`} role="alert" className="text-sm text-destructive">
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
  const { label, hint, ...input } = props;
  const { id, invalid, describedBy } = useField(props.name, hint);
  return (
    <Field id={id} name={props.name} label={label} hint={hint}>
      <Input {...input} id={id} aria-invalid={invalid || undefined} aria-describedby={describedBy} />
    </Field>
  );
}

type SelectFieldProps = Pick<React.ComponentProps<typeof FormSelect>, "name" | "options" | "defaultValue" | "placeholder"> & { label: string; hint?: string };

export function SelectField({ label, hint, ...select }: SelectFieldProps) {
  const field = useField(select.name, hint);
  return (
    <Field id={field.id} name={select.name} label={label} hint={hint}>
      <FormSelect {...select} {...field} />
    </Field>
  );
}

export function DateField({ name, label, defaultValue }: { name: string; label: string; defaultValue: string }) {
  const field = useField(name);
  return (
    <Field id={field.id} name={name} label={label}>
      <DatePicker name={name} defaultValue={defaultValue} {...field} />
    </Field>
  );
}

/** Start and end of play, side by side */
export function TimeFields({ start, end }: { start: string; end: string }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <TextField type="time" name="startTime" label="Giờ bắt đầu" defaultValue={start} />
      <TextField type="time" name="endTime" label="Giờ kết thúc" defaultValue={end} />
    </div>
  );
}

/** Six-digit code that submits its form once complete; a wrong code clears the boxes for another try. */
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
      <p aria-hidden className="text-sm font-semibold">{label}</p>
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
