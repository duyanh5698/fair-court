"use client";

import { Dialog as RadixDialog } from "radix-ui";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * A centred popup with a title bar and a scrolling body.
 * `trigger` is the element that opens it (a button); `children` can be server-rendered content.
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
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <RadixDialog.Root>
      <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <RadixDialog.Content
          className={cn(
            "fixed top-1/2 left-1/2 z-50 flex max-h-[90dvh] w-[min(94vw,520px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[26px] bg-card shadow-xl",
            className,
          )}
        >
          <div className="flex shrink-0 items-center justify-between gap-3 border-b px-6 py-4">
            <RadixDialog.Title className="font-heading text-xl font-bold">{title}</RadixDialog.Title>
            <RadixDialog.Close className="inline-flex size-10 items-center justify-center rounded-full border hover:bg-panel" aria-label="Đóng">
              <X className="size-5" aria-hidden />
            </RadixDialog.Close>
          </div>
          <RadixDialog.Description className="sr-only">{description ?? ""}</RadixDialog.Description>
          <div className="min-h-0 overflow-y-auto p-6">{children}</div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
