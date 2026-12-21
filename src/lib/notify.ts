import { toast } from "sonner";

/** App toasts: a short bold title, the action's own message underneath. */
export function notifySuccess(message: string) {
  toast.success("Thành công", { description: message });
}

export function notifyError(message: string) {
  toast.error("Không thành công", { description: message });
}
