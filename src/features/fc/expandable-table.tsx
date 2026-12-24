"use client";

import { useState } from "react";
import { Maximize2, X } from "lucide-react";
import { Dialog as RadixDialog } from "radix-ui";

import { SectionTitle } from "@/components/fc/card";
import { Button } from "@/components/ui/button";

/**
 * A wide table that scrolls sideways inside its own box, with a button to view it full screen.
 * The table never widens the page around it. On laptops the box is at most one screen tall, so a sticky
 * header row stays in view; phones use the full-screen view for that.
 */
export function ExpandableTable({ title, heading, children }: { title: string; /** Section title shown on the same line as the button: words, or an icon and words */ heading?: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const expand = (
    <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
      <Maximize2 className="size-4" aria-hidden />
      Xem đầy đủ
    </Button>
  );
  return (
    <>
      {heading ? <SectionTitle aside={expand}>{heading}</SectionTitle> : <div className="mb-3 flex justify-end">{expand}</div>}
      <div tabIndex={0} role="region" aria-label={title} className="w-full max-w-full overflow-auto overscroll-x-contain rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:max-h-[calc(100dvh-4rem)]">{children}</div>

      <RadixDialog.Root open={open} onOpenChange={setOpen}>
        <RadixDialog.Portal>
          <RadixDialog.Overlay className="fixed inset-0 z-50 bg-[#1F2A2E]/45 backdrop-blur-[3px]" />
          <RadixDialog.Content className="fixed inset-2 z-50 flex flex-col gap-4 overflow-hidden rounded-3xl bg-card p-4 shadow-float outline-none sm:inset-4 md:p-6">
            <div className="flex shrink-0 items-center justify-between gap-3">
              <RadixDialog.Title className="fc-title text-xl">{title}</RadixDialog.Title>
              <RadixDialog.Close className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-brand-soft hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none" aria-label="Đóng">
                <X className="size-5" aria-hidden />
              </RadixDialog.Close>
            </div>
            <RadixDialog.Description className="sr-only">Bảng thống kê đầy đủ, cuộn ngang và cuộn dọc để xem hết.</RadixDialog.Description>
            <div tabIndex={0} role="region" aria-label={title} className="min-h-0 flex-1 overflow-auto overscroll-contain rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{children}</div>
          </RadixDialog.Content>
        </RadixDialog.Portal>
      </RadixDialog.Root>
    </>
  );
}
