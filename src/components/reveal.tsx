"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/animate-ui/primitives/radix/collapsible";
import { cn } from "@/lib/utils";

/** A row that opens to show its content in place (sliding open), e.g. a form that is only needed now and then. */
export function Reveal({
  title,
  description,
  action,
  defaultOpen = false,
  className,
  children,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Label of the open button, e.g. "Thêm ngay" */
  action: string;
  defaultOpen?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Collapsible open={open} onOpenChange={setOpen} asChild>
    <section className={cn("rounded-3xl border bg-card p-5 md:p-6", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <h2 className="font-heading text-lg font-semibold">{title}</h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        <CollapsibleTrigger
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border bg-background px-4 text-sm font-semibold transition-colors hover:bg-panel focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {open ? "Thu gọn" : action}
          <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent>
        <div className="pt-4">{children}</div>
      </CollapsibleContent>
    </section>
    </Collapsible>
  );
}
