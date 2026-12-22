"use client";

import { useState } from "react";

import { TextField } from "@/components/fc/form";

type Props = { defaultMode?: "equal" | "gender" | "total"; defaultPrice?: number; defaultMale?: number; defaultFemale?: number };

/**
 * How a session's costs are shared: one price for everyone, one price for men and one for women,
 * or the session's total spending divided equally.
 * Only the fields for the chosen way are shown.
 */
export function SplitFields({ defaultMode = "equal", defaultPrice, defaultMale, defaultFemale }: Props) {
  const [mode, setMode] = useState<"equal" | "gender" | "total">(defaultMode);
  // A "total" session stores 0 as its fees: leave the price fields empty instead of offering 0 đ
  const priceText = (fee?: number) => (fee === undefined || defaultMode === "total" ? "" : String(fee));
  // Kept here so a price survives switching to another way and back
  const [price, setPrice] = useState(() => priceText(defaultPrice));
  const [male, setMale] = useState(() => priceText(defaultMale));
  const [female, setFemale] = useState(() => priceText(defaultFemale));
  return (
    <div className="grid grid-cols-1 gap-4">
      <fieldset className="grid grid-cols-1 gap-1.5">
        <legend className="mb-1.5 text-sm font-semibold">Cách chia tiền</legend>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))] gap-2">
          {[
            { value: "equal", label: "Chia đều", hint: "Mọi người đóng cùng một số tiền mỗi buổi" },
            { value: "gender", label: "Chia theo giới tính", hint: "Nam và nữ đóng số tiền khác nhau" },
            { value: "total", label: "Chia đều tổng chi", hint: "Tiền sân và các khoản chi của buổi, chia đều cho người có mặt" },
          ].map((opt) => (
            <label key={opt.value} className="cursor-pointer">
              <input
                type="radio"
                name="split"
                value={opt.value}
                checked={mode === opt.value}
                onChange={() => setMode(opt.value as "equal" | "gender" | "total")}
                className="peer sr-only"
              />
              <span className="flex h-full flex-col gap-0.5 rounded-2xl border bg-background px-4 py-3 transition-colors peer-checked:border-primary peer-checked:bg-brand-soft peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                <span className="font-semibold">{opt.label}</span>
                <span className="text-xs text-muted-foreground">{opt.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {mode === "total" ? null : mode === "equal" ? (
        <TextField name="price" label="Tiền mỗi người mỗi buổi" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Ví dụ: 40k" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="maleFee" label="Tiền mỗi bạn nam mỗi buổi" value={male} onChange={(e) => setMale(e.target.value)} placeholder="Ví dụ: 40k" />
          <TextField name="femaleFee" label="Tiền mỗi bạn nữ mỗi buổi" value={female} onChange={(e) => setFemale(e.target.value)} placeholder="Ví dụ: 30k" />
        </div>
      )}
    </div>
  );
}
