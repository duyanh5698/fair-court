"use client";

import { useState } from "react";

import { FcForm } from "@/components/fc/form";
import { ConfirmSubmitButton } from "@/components/form-parts";
import { Input } from "@/components/ui/input";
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

  async function onPick(file: File | undefined) {
    setLocalError("");
    if (!file) return;
    setBusy(true);
    try {
      setDataUrl(await toCompactDataUrl(file, { maxSide: 1400, maxBytes: 580 * 1024 }));
    } catch {
      setLocalError("Không đọc được ảnh này. Thử ảnh khác (PNG, JPG hoặc WebP).");
      setDataUrl("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-3 rounded-2xl border bg-background p-4">
      <p className="font-semibold">{title}</p>
      <p className="text-xs text-muted-foreground">{hasImage ? "Đã có ảnh QR. Tải ảnh mới để thay." : "Chưa có ảnh QR."}</p>
      <Input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => onPick(e.target.files?.[0])} aria-label={`Chọn ảnh ${title}`} />
      {localError ? <p className="text-sm text-destructive">{localError}</p> : null}
      {busy ? <p className="text-sm text-muted-foreground">Đang xử lý ảnh…</p> : null}
      <FcForm action={action} submitLabel="Lưu QR" className="gap-3">
        <input type="hidden" name="memberId" value={memberId} />
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="image" value={dataUrl} />
      </FcForm>
      {hasImage ? (
        <FcForm action={removeAction} noSubmit>
          <div>
            <ConfirmSubmitButton confirmLabel="Xoá hẳn ảnh QR này?">Xoá QR này</ConfirmSubmitButton>
          </div>
        </FcForm>
      ) : null}
    </div>
  );
}
