"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const LENGTH = 6;

type PinCodeInputProps = {
  /** Name of the hidden field that carries the whole code */
  name: string;
  /** Accessible label for the group, e.g. "Mã PIN" */
  label: string;
  autoFocus?: boolean;
  invalid?: boolean;
  describedBy?: string;
  /** Called once all six digits are filled, e.g. to submit the form */
  onComplete?: (code: string) => void;
  className?: string;
};

/** Six one-digit boxes for a numeric PIN: typing moves on, Backspace moves back, pasting fills them all. */
export function PinCodeInput({ name, label, autoFocus, invalid, describedBy, onComplete, className }: PinCodeInputProps) {
  const [digits, setDigits] = useState<string[]>(() => Array(LENGTH).fill(""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const completedRef = useRef<string | null>(null);
  const code = digits.join("");

  // Report completion after the render, so the hidden field already holds all six digits
  // when a form submits from onComplete. Each full code is reported once.
  useEffect(() => {
    if (code.length < LENGTH) {
      completedRef.current = null;
    } else if (completedRef.current !== code) {
      completedRef.current = code;
      onComplete?.(code);
    }
  }, [code, onComplete]);
  const focus = (index: number) => refs.current[Math.max(0, Math.min(LENGTH - 1, index))]?.focus();

  function fill(start: number, text: string) {
    const incoming = text.replace(/\D/g, "").slice(0, LENGTH - start).split("");
    if (incoming.length === 0) return;
    const next = [...digits];
    incoming.forEach((d, i) => (next[start + i] = d));
    setDigits(next);
    focus(start + incoming.length);
  }

  function onKeyDown(index: number, event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !digits[index]) {
      event.preventDefault();
      const next = [...digits];
      next[index - 1] = "";
      setDigits(next);
      focus(index - 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focus(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focus(index + 1);
    }
  }

  return (
    <div role="group" aria-label={label} aria-describedby={describedBy} className={cn("flex w-full min-w-0 gap-2 sm:gap-3", className)}>
      <input type="hidden" name={name} value={code} />
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el;
          }}
          value={digit}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          pattern="[0-9]*"
          maxLength={LENGTH}
          autoFocus={autoFocus && index === 0}
          aria-label={`${label}, số ${index + 1}`}
          aria-invalid={invalid || undefined}
          onFocus={(e) => e.target.select()}
          onKeyDown={(e) => onKeyDown(index, e)}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, "");
            if (!value) {
              const next = [...digits];
              next[index] = "";
              setDigits(next);
            } else if (digit && value.length === 2) {
              // Typed next to the digit already there: the new one replaces it
              fill(index, value.replace(digit, ""));
            } else {
              // A longer value means paste or one-time-code autofill: spread it over the boxes
              fill(index, value.length > 1 ? value : value.slice(-1));
            }
          }}
          onPaste={(e) => {
            e.preventDefault();
            fill(index, e.clipboardData.getData("text"));
          }}
          className={cn(
            "fc-numeral aspect-[5/6] min-w-0 max-w-14 flex-1 rounded-xl border border-input bg-field text-center text-[1.625rem] outline-none transition-[background-color,border-color,box-shadow] hover:border-foreground/45",
            "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20",
            digit && "border-primary/60 bg-brand-soft",
            invalid && "border-destructive bg-negative-soft",
          )}
        />
      ))}
    </div>
  );
}
