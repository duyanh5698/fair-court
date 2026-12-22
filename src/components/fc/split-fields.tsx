"use client";

import { useState } from "react";

import { TextField } from "@/components/fc/form";
import { Segmented } from "@/components/fc/segmented";

type Mode = "equal" | "gender" | "total";

const WAYS: { value: Mode; label: string; hint: string }[] = [
  { value: "equal", label: "Chia đều", hint: "Mọi người đóng cùng một số tiền mỗi buổi" },
  { value: "gender", label: "Chia theo giới tính", hint: "Nam và nữ đóng số tiền khác nhau" },
  { value: "total", label: "Chia đều tổng chi", hint: "Tiền sân và các khoản chi của buổi, chia đều cho người có mặt" },
];

type Props = { defaultMode?: Mode; defaultPrice?: number; defaultMale?: number; defaultFemale?: number };

/**
 * How a session's costs are shared: one price for everyone, one price for men and one for women,
 * or the session's total spending divided equally.
 * Only the fields for the chosen way are shown.
 */
export function SplitFields({ defaultMode = "equal", defaultPrice, defaultMale, defaultFemale }: Props) {
  const [mode, setMode] = useState<Mode>(defaultMode);
  // A "total" session stores 0 as its fees: leave the price fields empty instead of offering 0 đ
  const priceText = (fee?: number) => (fee === undefined || defaultMode === "total" ? "" : String(fee));
  // Kept here so a price survives switching to another way and back
  const [price, setPrice] = useState(() => priceText(defaultPrice));
  const [male, setMale] = useState(() => priceText(defaultMale));
  const [female, setFemale] = useState(() => priceText(defaultFemale));
  return (
    <div className="grid grid-cols-1 gap-3">
      <div className="grid grid-cols-1 gap-2">
        <Segmented
          name="split"
          legend="Cách chia tiền"
          showLegend
          options={WAYS}
          value={mode}
          onChange={(value) => setMode(value as Mode)}
          className="max-sm:grid-flow-row"
        />
        <p className="px-1 text-sm text-muted-foreground" aria-live="polite">{WAYS.find((w) => w.value === mode)?.hint}</p>
      </div>
      {mode === "total" ? null : mode === "equal" ? (
        <TextField name="price" label="Tiền mỗi người mỗi buổi" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Ví dụ: 40k" />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField name="maleFee" label="Tiền mỗi bạn nam mỗi buổi" value={male} onChange={(e) => setMale(e.target.value)} placeholder="Ví dụ: 40k" />
          <TextField name="femaleFee" label="Tiền mỗi bạn nữ mỗi buổi" value={female} onChange={(e) => setFemale(e.target.value)} placeholder="Ví dụ: 30k" />
        </div>
      )}
    </div>
  );
}
