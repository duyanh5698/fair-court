"use client";

import { useState } from "react";
import { Maximize2, X } from "lucide-react";
import { Dialog as RadixDialog } from "radix-ui";

import { Button } from "@/components/ui/button";

/**
 * A wide table that scrolls sideways inside its own box, with a button to view it full screen.
 * The table never widens the page around it.
 */
export function ExpandableTable({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="mb-3 flex justify-end">
        <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
          <Maximize2 className="size-4" aria-hidden />
          Xem đầy đủ
        </Button>
      </div>
      <div tabIndex={0} role="region" aria-label={title} className="w-full max-w-full overflow-x-auto overscroll-x-contain rounded-2xl border focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{children}</div>

      <RadixDialog.Root open={open} onOpenChange={setOpen}>
        <RadixDialog.Portal>
          <RadixDialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
          <RadixDialog.Content className="fixed inset-0 z-50 flex flex-col gap-4 overflow-hidden bg-background p-4 md:p-6">
            <div className="flex shrink-0 items-center justify-between gap-3">
              <RadixDialog.Title className="font-heading text-xl font-bold">{title}</RadixDialog.Title>
              <RadixDialog.Close className="inline-flex size-11 items-center justify-center rounded-full border hover:bg-panel" aria-label="Đóng">
                <X className="size-5" aria-hidden />
              </RadixDialog.Close>
            </div>
            <RadixDialog.Description className="sr-only">Bảng thống kê đầy đủ, cuộn ngang và cuộn dọc để xem hết.</RadixDialog.Description>
            <div tabIndex={0} role="region" aria-label={title} className="min-h-0 flex-1 overflow-auto overscroll-contain rounded-2xl border focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{children}</div>
          </RadixDialog.Content>
        </RadixDialog.Portal>
      </RadixDialog.Root>
    </>
  );
}
