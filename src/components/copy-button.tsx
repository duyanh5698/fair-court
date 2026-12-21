"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { Button } from "@/components/ui/button";

export function CopyButton({
  value,
  label = "Sao chép",
  iconOnly = false,
  variant = "outline",
}: {
  value: string;
  label?: string;
  /** Just the icon, with the label read out by screen readers */
  iconOnly?: boolean;
  variant?: "outline" | "default";
}) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant={variant}
      size={iconOnly ? "icon-touch" : "touch"}
      className="transition-transform active:scale-95"
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
    >
      {/* The copy icon spins out and a tick pops in; the button gives a little press */}
      <span data-icon="inline-start" className="relative inline-flex size-5 items-center justify-center">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={copied ? "check" : "copy"}
            initial={{ scale: 0, rotate: -90, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={{ scale: 0, rotate: 90, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 25 }}
            className="inline-flex"
          >
            {copied ? <Check className="size-5" aria-hidden /> : <Copy className="size-5" aria-hidden />}
          </motion.span>
        </AnimatePresence>
      </span>
      <span aria-live="polite" className={iconOnly ? "sr-only" : undefined}>
        {copied ? "Đã sao chép" : label}
      </span>
    </Button>
  );
}
