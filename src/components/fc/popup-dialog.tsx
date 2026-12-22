"use client";

import { createContext, useContext, useState } from "react";
import { Dialog as RadixDialog } from "radix-ui";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

const PopupCloseContext = createContext<(() => void) | null>(null);

/** Closes the popup around the caller; null when there is none. */
export function usePopupClose() {
  return useContext(PopupCloseContext);
}

/**
 * The app's one popup: a centred panel on laptops, a bottom sheet on phones.
 * `trigger` is the element that opens it (a button); `children` can be server-rendered content.
 * A form inside closes it after saving with <FcForm closePopup>.
 */
export function PopupDialog({
  trigger,
  title,
  description,
  className,
  children,
}: {
  trigger: React.ReactNode;
  title: React.ReactNode;
  description?: string;
  /** Extra classes for the panel, e.g. a wider "sm:w-[min(94vw,760px)]" */
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <RadixDialog.Root open={open} onOpenChange={setOpen}>
      <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-50 bg-black/40 duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <RadixDialog.Content
          {...(description ? {} : { "aria-describedby": undefined })}
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col overflow-hidden rounded-t-3xl bg-card text-card-foreground shadow-xl duration-200 outline-none",
            "data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom",
            "sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-h-[90dvh] sm:w-[min(94vw,520px)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl",
            "sm:data-[state=closed]:fade-out-0 sm:data-[state=closed]:slide-out-to-bottom-2 sm:data-[state=open]:fade-in-0 sm:data-[state=open]:slide-in-from-bottom-2",
            className,
          )}
        >
          <div className="flex shrink-0 items-center justify-between gap-3 border-b py-3 pr-3 pl-5 sm:py-4 sm:pr-4 sm:pl-6">
            <RadixDialog.Title className="min-w-0 truncate font-heading text-xl font-bold">{title}</RadixDialog.Title>
            <RadixDialog.Close
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-panel hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              aria-label="Đóng"
            >
              <X className="size-5" aria-hidden />
            </RadixDialog.Close>
          </div>
          {description ? <RadixDialog.Description className="sr-only">{description}</RadixDialog.Description> : null}
          <div className="min-h-0 overflow-y-auto overscroll-contain p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6">
            <PopupCloseContext.Provider value={() => setOpen(false)}>{children}</PopupCloseContext.Provider>
          </div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
