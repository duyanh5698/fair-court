"use client";

import { useState } from "react";

import { TextField } from "@/components/fc/form";

type Props = { defaultMode?: "equal" | "gender"; defaultPrice?: number; defaultMale?: number; defaultFemale?: number };

/**
 * How the month's costs are shared: one price for everyone, or one price for men and one for women.
 * Only the fields for the chosen way are shown.
 */
export function SplitFields({ defaultMode = "equal", defaultPrice, defaultMale, defaultFemale }: Props) {
  const [mode, setMode] = useState<"equal" | "gender">(defaultMode);
  return (
    <div className="grid gap-4">
      <fieldset className="grid gap-1.5">
        <legend className="text-sm font-semibold">Cách chia tiền</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            { value: "equal", label: "Chia đều", hint: "Mọi người đóng cùng một số tiền mỗi buổi" },
            { value: "gender", label: "Chia theo giới tính", hint: "Nam và nữ đóng số tiền khác nhau" },
          ].map((opt) => (
            <label key={opt.value} className="cursor-pointer">
              <input
                type="radio"
                name="split"
                value={opt.value}
                checked={mode === opt.value}
                onChange={() => setMode(opt.value as "equal" | "gender")}
                className="peer sr-only"
              />
              <span className="flex h-full flex-col gap-0.5 rounded-[16px] border bg-background px-4 py-3 transition-colors peer-checked:border-primary peer-checked:bg-brand-soft peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                <span className="font-semibold">{opt.label}</span>
                <span className="text-xs text-muted-foreground">{opt.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {mode === "equal" ? (
        <TextField name="price" label="Tiền mỗi người mỗi buổi" defaultValue={defaultPrice !== undefined ? String(defaultPrice) : ""} placeholder="Ví dụ: 40k" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="maleFee" label="Tiền mỗi bạn nam mỗi buổi" defaultValue={defaultMale !== undefined ? String(defaultMale) : ""} placeholder="Ví dụ: 40k" />
          <TextField name="femaleFee" label="Tiền mỗi bạn nữ mỗi buổi" defaultValue={defaultFemale !== undefined ? String(defaultFemale) : ""} placeholder="Ví dụ: 30k" />
        </div>
      )}
    </div>
  );
}
