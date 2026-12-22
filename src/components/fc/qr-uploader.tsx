"use client";

import { useState } from "react";
import { ImageUp } from "lucide-react";

import { FcForm } from "@/components/fc/form";
import { ConfirmSubmitButton } from "@/components/form-parts";
import { buttonVariants } from "@/components/ui/button";
import { toCompactDataUrl } from "@/lib/image-resize";
import type { ActionState } from "@/lib/action-state";

type Props = {
  title: string;
  memberId: string;
  kind: "host" | "payer";
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  removeAction: (state: ActionState, formData: FormData) => Promise<ActionState>;
  hasImage: boolean;
};

/** Pick a QR picture, shrink it in the browser, then save it through the server action. */
export function QrUploader({ title, memberId, kind, action, removeAction, hasImage }: Props) {
  const [dataUrl, setDataUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState("");
  const [fileName, setFileName] = useState("");

  async function onPick(file: File | undefined) {
    setLocalError("");
    if (!file) return;
    setFileName(file.name);
    setBusy(true);
    try {
      setDataUrl(await toCompactDataUrl(file, { maxSide: 1400, maxBytes: 580 * 1024 }));
    } catch {
      setLocalError("Không đọc được ảnh này. Thử ảnh khác (PNG, JPG hoặc WebP).");
      setDataUrl("");
      setFileName("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-3 rounded-3xl bg-tile p-5 [--field:var(--muted)]">
      <p className="font-medium">{title}</p>
      <p className="text-xs text-muted-foreground">{hasImage ? "Đã có ảnh QR. Tải ảnh mới để thay." : "Chưa có ảnh QR."}</p>
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <label className={buttonVariants({ variant: "secondary", className: "relative cursor-pointer has-focus-visible:ring-2 has-focus-visible:ring-ring" })}>
          <ImageUp aria-hidden />
          Chọn ảnh
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => onPick(e.target.files?.[0])} aria-label={`Chọn ảnh ${title}`} className="sr-only" />
        </label>
        {fileName ? <span className="min-w-0 truncate text-sm text-muted-foreground">{fileName}</span> : null}
      </div>
      {localError ? <p className="text-sm text-destructive">{localError}</p> : null}
      {busy ? <p className="text-sm text-muted-foreground">Đang xử lý ảnh…</p> : null}
      <FcForm action={action} submitLabel="Lưu QR" className="gap-3">
        <input type="hidden" name="memberId" value={memberId} />
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="image" value={dataUrl} />
      </FcForm>
      {hasImage ? (
        <FcForm action={removeAction} noSubmit>
          <div className="flex max-sm:*:flex-1">
            <ConfirmSubmitButton confirmLabel="Xoá hẳn ảnh QR này?">Xoá QR này</ConfirmSubmitButton>
          </div>
        </FcForm>
      ) : null}
    </div>
  );
}
