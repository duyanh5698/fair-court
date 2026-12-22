import { toast } from "sonner";

/** App toasts. Success is one short line that leaves quickly; an error stays longer and says so. */
export function notifySuccess(message: string) {
  toast.success(message, { duration: 2500 });
}

export function notifyError(message: string) {
  toast.error("Không thành công", { description: message });
}
