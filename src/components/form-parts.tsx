"use client";

import { useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/action-state";
import { notifyError, notifySuccess } from "@/lib/notify";
import { cn } from "@/lib/utils";

/** In a route modal, a successful save shows a toast and closes the modal (history back). */
export function useCloseModalOnSuccess(state: ActionState, inModal: boolean) {
  const router = useRouter();
  useEffect(() => {
    if (inModal && state?.success) {
      notifySuccess(state.success);
      router.back();
    }
  }, [state, inModal, router]);
}

/**
 * Pass to a form's onReset. React resets a form after its action runs, which
 * would wipe what the member typed when the server answers with a validation
 * error, and leave controlled checkboxes showing values out of sync with state.
 * Forms that leave the screen on success (redirect or closing the modal) never
 * need that reset.
 */
export function keepValuesAfterSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-destructive">
      {message}
    </p>
  );
}

export function FormMessage({ error, success }: { error?: string; success?: string }) {
  if (error) {
    return (
      <p role="alert" className="rounded-md border border-destructive/30 bg-negative-soft px-3 py-2 text-sm text-destructive">
        {error}
      </p>
    );
  }
  if (success) {
    return (
      <p role="status" className="rounded-md border border-positive/30 bg-positive-soft px-3 py-2 text-sm text-positive">
        {success}
      </p>
    );
  }
  return null;
}

type SubmitButtonProps = React.ComponentProps<typeof Button> & { pendingLabel?: string };

export function SubmitButton({ children, pendingLabel, size = "touch", ...props }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size={size} disabled={pending || props.disabled} aria-busy={pending} {...props}>
      {pending ? (pendingLabel ?? "Đang lưu…") : children}
    </Button>
  );
}

/** Destructive submit that needs a second tap, instead of a blocking browser dialog. */
export function ConfirmSubmitButton({
  children,
  confirmLabel = "Bấm lần nữa để xác nhận",
  className,
  ...props
}: SubmitButtonProps & { confirmLabel?: string }) {
  const [armed, setArmed] = useState(false);
  const { pending } = useFormStatus();
  return (
    <Button
      // Always "button": switching to "submit" inside the first click would submit right away
      type="button"
      variant="destructive"
      size="touch"
      disabled={pending}
      onClick={(event) => {
        if (!armed) {
          setArmed(true);
          return;
        }
        event.currentTarget.form?.requestSubmit();
      }}
      onBlur={() => setArmed(false)}
      className={cn(armed && "bg-destructive text-white hover:bg-destructive/90", className)}
      {...props}
    >
      {pending ? "Đang xử lý…" : armed ? confirmLabel : children}
    </Button>
  );
}

/** Show an action's outcome as a toast; safe to call after the form has left the screen. */
export function toastActionResult(state: ActionState) {
  if (state?.success) notifySuccess(state.success);
  if (state?.error) notifyError(state.error);
}

type FormAction = (state: ActionState, formData: FormData) => Promise<ActionState>;

/** useActionState that also toasts the outcome; field errors stay inline in the form. `toastError: false` when the form shows the error itself. */
export function useToastActionState(action: FormAction, { toastError = true }: { toastError?: boolean } = {}) {
  const router = useRouter();
  return useActionState(async (state: ActionState, formData: FormData) => {
    const result = await action(state, formData);
    if (toastError || !result?.error) toastActionResult(result);
    // Server actions that succeed without redirecting must refresh the page data, or the list stays stale
    if (result?.success) router.refresh();
    return result;
  }, undefined);
}

type ActionFormProps = Omit<React.ComponentProps<"form">, "action"> & {
  action: FormAction;
};

/**
 * Form for one-tap server actions (confirm, restore, undo…). The toast is raised
 * from the action callback rather than an effect, because the row holding the
 * form usually disappears in the same render that delivers the result.
 */
export function ActionForm({ action, ...props }: ActionFormProps) {
  return (
    <form
      {...props}
      action={async (formData) => {
        toastActionResult(await action(undefined, formData));
      }}
    />
  );
}

/** Rendered when a modal's record no longer exists (e.g. just deleted): close the modal quietly. */
export function CloseModal({ message }: { message?: string }) {
  const router = useRouter();
  // Dev Strict Mode runs this effect twice on mount; a second back() would leave the page under the modal
  const closed = useRef(false);
  useEffect(() => {
    if (closed.current) return;
    closed.current = true;
    if (message) notifySuccess(message);
    router.back();
  }, [message, router]);
  return null;
}
