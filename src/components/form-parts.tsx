"use client";

import { useActionState, useState, type FormEvent } from "react";
import { useFormStatus } from "react-dom";
import { unstable_rethrow, useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/action-state";
import { notifyError, notifySuccess } from "@/lib/notify";
import { cn } from "@/lib/utils";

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

export function FormMessage({ error, success }: { error?: string; success?: string }) {
  if (error) {
    return (
      <p role="alert" className="rounded-xl border border-dashed border-negative bg-negative-soft px-4 py-3 text-sm font-semibold text-destructive">
        {error}
      </p>
    );
  }
  if (success) {
    return (
      <p role="status" className="rounded-xl bg-positive-soft px-4 py-3 text-sm text-positive">
        {success}
      </p>
    );
  }
  return null;
}

type SubmitButtonProps = React.ComponentProps<typeof Button> & { pendingLabel?: string };

export function SubmitButton({ children, pendingLabel, size = "touch", disabled, ...props }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size={size} disabled={pending || disabled} aria-busy={pending} {...props}>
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
      className={cn(armed && "border-destructive bg-destructive text-white hover:bg-destructive dark:bg-destructive dark:text-background", className)}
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
    let result: ActionState;
    try {
      result = await action(state, formData);
    } catch (error) {
      unstable_rethrow(error); // redirects travel as errors
      console.error(error);
      result = { error: "Chưa nhận được phản hồi nên có thể chưa lưu. Kiểm tra mạng và danh sách, rồi thử lại." };
    }
    if (toastError || !result?.error) toastActionResult(result);
    // Server actions that succeed without redirecting must refresh the page data, or the list stays stale
    if (result?.success) router.refresh();
    return result;
  }, undefined);
}
