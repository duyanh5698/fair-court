"use client";

import { createContext, useContext, useRef, useState } from "react";
import { Dialog as RadixDialog } from "radix-ui";
import { X } from "lucide-react";

import { useBackGuard } from "@/hooks/use-back-guard";
import { notifyError } from "@/lib/notify";
import { cn } from "@/lib/utils";

const PopupCloseContext = createContext<(() => void) | null>(null);
const PopupDirtyContext = createContext<() => void>(() => {});

/** Closes the popup around the caller; null when there is none. */
export function usePopupClose() {
  return useContext(PopupCloseContext);
}

/** For controls that are not native inputs: tells the popup around them that something was entered. */
export function usePopupDirty() {
  return useContext(PopupDirtyContext);
}

/**
 * The app's one popup: a centred panel on laptops, a floating sheet at the bottom on phones.
 * `trigger` is the element that opens it (a button); `children` can be server-rendered content.
 * A form inside closes it after saving with <FcForm closePopup>.
 */
export function PopupDialog({
  trigger,
  title,
  icon,
  description,
  className,
  children,
}: {
  trigger: React.ReactNode;
  title: React.ReactNode;
  /** A 20px icon shown in a round tile before the title */
  icon?: React.ReactNode;
  description?: string;
  /** Extra classes for the panel, e.g. a wider "sm:w-[min(94vw,760px)]" */
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  // Something was typed: a stray tap outside, Escape or Back must not throw it away. The close button still does.
  const dirty = useRef(false);
  const [markDirty] = useState(() => () => {
    dirty.current = true;
  });
  const keepIfDirty = (event: Event) => {
    if (dirty.current) event.preventDefault();
  };
  // On phones Back is how people close a sheet
  useBackGuard(open, () => {
    if (dirty.current) {
      notifyError("Bạn chưa lưu. Bấm nút X nếu muốn bỏ.");
      return false;
    }
    setOpen(false);
    return true;
  });
  return (
    <RadixDialog.Root open={open} onOpenChange={setOpen}>
      <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-50 bg-[#17191C]/30 backdrop-blur-sm duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <RadixDialog.Content
          onOpenAutoFocus={() => { dirty.current = false; }}
          onInteractOutside={keepIfDirty}
          onEscapeKeyDown={keepIfDirty}
          {...(description ? {} : { "aria-describedby": undefined })}
          className={cn(
            "fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-50 flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-4xl bg-popup text-foreground shadow-float duration-300 outline-none",
            "data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom",
            "sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-h-[90dvh] sm:w-[min(94vw,520px)] sm:-translate-x-1/2 sm:-translate-y-1/2",
            "sm:data-[state=closed]:fade-out-0 sm:data-[state=closed]:slide-out-to-bottom-2 sm:data-[state=open]:fade-in-0 sm:data-[state=open]:slide-in-from-bottom-2",
            className,
          )}
        >
          <div className="flex shrink-0 items-center gap-3 px-5 pt-5 pb-2 sm:px-7 sm:pt-6">
            {icon ? (
              <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-full bg-tile text-primary [&_svg]:size-5">
                {icon}
              </span>
            ) : null}
            <RadixDialog.Title className="line-clamp-2 min-w-0 flex-1 text-xl leading-tight tracking-tight wrap-anywhere min-[22.5rem]:text-2xl min-[22.5rem]:leading-tight">{title}</RadixDialog.Title>
            <RadixDialog.Close
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-tile text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              aria-label="Đóng"
            >
              <X className="size-5" aria-hidden />
            </RadixDialog.Close>
          </div>
          {description ? <RadixDialog.Description className="sr-only">{description}</RadixDialog.Description> : null}
          <div onChange={markDirty} className="scroll-fade min-h-0 scroll-py-24 overflow-y-auto overscroll-contain px-5 pt-4 pb-5 sm:px-7 sm:pb-7">
            <PopupDirtyContext.Provider value={markDirty}>
              <PopupCloseContext.Provider value={() => setOpen(false)}>{children}</PopupCloseContext.Provider>
            </PopupDirtyContext.Provider>
          </div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
