"use client";

import { useReducedMotion } from "motion/react";

import { SlidingNumber } from "@/components/animate-ui/primitives/texts/sliding-number";
import { MoneyAmount } from "@/components/money-amount";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatSignedVND, formatVND } from "@/lib/money";
import { cn } from "@/lib/utils";

/** Amount (optionally signed and colored like MoneyAmount) whose digits roll to the new value after an entry changes it; static on first paint. */
export function AnimatedMoney({ amount, signed = false, className }: { amount: number; signed?: boolean; className?: string }) {
  const reduceMotion = useReducedMotion();
  // The server cannot know this setting: the first paint has to match its HTML, the plain number follows
  const hydrated = useHydrated();
  if (hydrated && reduceMotion) return <MoneyAmount amount={amount} signed={signed} className={className} />;

  return (
    <span
      className={cn(
        "tabular whitespace-nowrap",
        signed && amount > 0 && "text-positive",
        signed && amount < 0 && "text-negative",
        className,
      )}
    >
      <span className="sr-only">{signed ? formatSignedVND(amount) : formatVND(amount)}</span>
      <span aria-hidden>
        {signed && amount > 0 && "+"}
        {amount < 0 && "−"}
        <SlidingNumber number={Math.abs(amount)} thousandSeparator="." initiallyStable />
        {" đ"}
      </span>
    </span>
  );
}
