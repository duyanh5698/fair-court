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
 * The app's one popup: a centred panel on laptops, a floating sheet at the bottom on phones, its title on a bar in
 * the interface colour.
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
        <RadixDialog.Overlay className="fixed inset-0 z-50 bg-[#1F2A2E]/45 backdrop-blur-[3px] duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <RadixDialog.Content
          onOpenAutoFocus={() => { dirty.current = false; }}
          onInteractOutside={keepIfDirty}
          onEscapeKeyDown={keepIfDirty}
          {...(description ? {} : { "aria-describedby": undefined })}
          className={cn(
            "fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-50 flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-4xl bg-popup text-foreground shadow-float duration-300 outline-none [--button-radius:10px]",
            "data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom",
            "sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-h-[90dvh] sm:w-[min(94vw,520px)] sm:-translate-x-1/2 sm:-translate-y-1/2",
            "sm:data-[state=closed]:fade-out-0 sm:data-[state=closed]:slide-out-to-bottom-2 sm:data-[state=open]:fade-in-0 sm:data-[state=open]:slide-in-from-bottom-2",
            className,
          )}
        >
          <PopupBar title={title}>
            {/* Phones: the sheet shows it can be put away */}
            <span aria-hidden className="absolute top-1.5 left-1/2 h-1 w-9 -translate-x-1/2 rounded-full bg-white/45 sm:hidden" />
          </PopupBar>
          {description ? <RadixDialog.Description className="sr-only">{description}</RadixDialog.Description> : null}
          <div onChange={markDirty} className="min-h-0 scroll-py-24 overflow-y-auto overscroll-contain px-5 pt-5 pb-5 sm:px-9 sm:pt-7 sm:pb-7">
            <PopupDirtyContext.Provider value={markDirty}>
              <PopupCloseContext.Provider value={() => setOpen(false)}>{children}</PopupCloseContext.Provider>
            </PopupDirtyContext.Provider>
          </div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}

/** The top of every popup: its title and the way out, white on the interface colour. Goes inside a Radix dialog. */
export function PopupBar({ title, children }: { title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="relative flex shrink-0 items-center gap-3 bg-brand-deep px-5 pt-4 pb-2.5 text-white sm:px-9 sm:py-2.5">
      {children}
      <RadixDialog.Title className="fc-title line-clamp-2 min-w-0 flex-1 text-xl leading-snug wrap-anywhere sm:text-[1.375rem]">{title}</RadixDialog.Title>
      <RadixDialog.Close
        className="-mr-2.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
        aria-label="Đóng"
      >
        <X className="size-6" aria-hidden />
      </RadixDialog.Close>
    </div>
  );
}
