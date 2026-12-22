"use client";

import { createContext, useContext, type ReactNode } from "react";

import { SubmitButton, useToastActionState } from "@/components/form-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ActionState } from "@/lib/action-state";
import { cn } from "@/lib/utils";

type Errors = Record<string, string>;
const ErrorsContext = createContext<{ errors: Errors; error?: string }>({ errors: {} });

type FcFormProps = {
  id?: string;
  /** A server action bound on the server (e.g. createSession.bind(null, slug, ym)) */
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  className?: string;
  children: ReactNode;
  submitLabel?: string;
  pendingLabel?: string;
  /** Hide the submit button (for forms with their own buttons) */
  noSubmit?: boolean;
};

/** Form bound to a server action: toasts the result, shows field errors next to each field. */
export function FcForm({ id, action, className, children, submitLabel = "Lưu", pendingLabel, noSubmit }: FcFormProps) {
  const [state, formAction] = useToastActionState(action);
  return (
    <ErrorsContext.Provider value={{ errors: state?.fieldErrors ?? {}, error: state?.error }}>
      <form id={id} action={formAction} className={cn("grid gap-4", className)}>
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

/** Button that submits a form with a different server action payload (e.g. "Xoá") */
export function FcSubmit({ children, variant = "outline", pendingLabel }: { children: ReactNode; variant?: "outline" | "destructive" | "default"; pendingLabel?: string }) {
  return (
    <SubmitButton variant={variant} pendingLabel={pendingLabel} size="touch">
      {children}
    </SubmitButton>
  );
}

export function useFieldErrors() {
  return useContext(ErrorsContext).errors;
}

export function Field({ name, label, hint, children }: { name: string; label: string; hint?: string; children: ReactNode }) {
  const error = useFieldErrors()[name];
  return (
    <div className="grid gap-1.5">
      <label htmlFor={name} className="text-sm font-semibold text-foreground">
        {label}
      </label>
      {children}
      {hint && !error ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? (
        <p id={`${name}-error`} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TextField(props: React.ComponentProps<typeof Input> & { name: string; label: string; hint?: string }) {
  const { label, hint, ...input } = props;
  const errors = useFieldErrors();
  return (
    <Field name={props.name} label={label} hint={hint}>
      <Input
        id={props.name}
        aria-invalid={!!errors[props.name] || undefined}
        aria-describedby={errors[props.name] ? `${props.name}-error` : undefined}
        {...input}
      />
    </Field>
  );
}

/** Small secondary action that submits its own server action (no form around it). */
export function InlineButton(props: React.ComponentProps<typeof Button>) {
  return <Button size="sm" variant="outline" {...props} />;
}
