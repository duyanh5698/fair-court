"use client";

import { useId, useState } from "react";
import { ImageUp } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { fieldBox, fieldLabel } from "@/lib/field";
import { toCompactDataUrl } from "@/lib/image-resize";
import { cn } from "@/lib/utils";

/** Sent instead of a picture while it is still being shrunk */
export const QR_BUSY = "busy";

type Props = {
  /** Form field that carries the new picture as a data URL; empty when none was picked */
  name: string;
  label: string;
  hasImage: boolean;
  /** The button that removes the saved picture */
  remove?: React.ReactNode;
};

/** A QR picture as one line of a form: what is there now, and a button to pick another. The browser shrinks it before it is sent. */
export function QrField({ name, label, hasImage, remove }: Props) {
  const id = useId();
  const [dataUrl, setDataUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const busy = dataUrl === QR_BUSY;

  async function onPick(file: File | undefined) {
    if (!file) return;
    setError("");
    setFileName(file.name);
    setDataUrl(QR_BUSY);
    try {
      setDataUrl(await toCompactDataUrl(file, { maxSide: 1400, maxBytes: 580 * 1024 }));
    } catch {
      setError("Không đọc được ảnh này. Thử ảnh khác (PNG, JPG hoặc WebP).");
      setDataUrl("");
      setFileName("");
    }
  }

  return (
    <div className="min-w-0">
      <p className={fieldLabel}>{label}</p>
      <input type="hidden" name={name} value={dataUrl} />
      <div className={cn(fieldBox, "flex min-h-11 items-center gap-1.5 py-1 pr-1 pl-3.5", error && "border-destructive bg-negative-soft")}>
        <p id={`${id}-state`} className={cn("min-w-0 flex-1 truncate", !fileName && !hasImage && "text-muted-foreground")} aria-live="polite">
          {busy ? "Đang xử lý ảnh…" : fileName || (hasImage ? "Đã có ảnh" : "Chưa có ảnh")}
        </p>
        {fileName ? null : remove}
        <label className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "relative h-9 cursor-pointer rounded-md px-3 has-focus-visible:ring-2 has-focus-visible:ring-ring")}>
          <ImageUp aria-hidden />
          {hasImage || fileName ? "Đổi ảnh" : "Chọn ảnh"}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => onPick(e.target.files?.[0])}
            aria-label={`Chọn ảnh ${label}`}
            aria-describedby={error ? `${id}-error` : `${id}-state`}
            className="sr-only"
          />
        </label>
      </div>
      {error ? <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
