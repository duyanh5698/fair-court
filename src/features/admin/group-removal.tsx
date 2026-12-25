"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { EyeOff, Trash2 } from "lucide-react";

import { SectionTitle } from "@/components/fc/card";
import { FcForm, FormActions, TextField } from "@/components/fc/form";
import { SubmitButton } from "@/components/form-parts";
import { Button } from "@/components/ui/button";
import { fieldFocus, switchOff, switchOn, switchTrack } from "@/lib/field";
import { sameName } from "@/lib/same-name";
import { cn } from "@/lib/utils";
import { deleteGroup, setGroupHidden } from "@/server/actions/admin";

type Props = { slug: string; name: string; hidden: boolean; memberCount: number; monthCount: number };

/** For the admin, at the end of a group's popup: take the group off the home page, or delete it for good. */
export function GroupRemoval({ slug, name, hidden, memberCount, monthCount }: Props) {
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);
  const confirmId = useId();
  const confirm = useRef<HTMLDivElement>(null);
  // It opens at the popup's end, below what can be seen
  useEffect(() => {
    if (deleting) confirm.current?.scrollIntoView({ block: "end" });
  }, [deleting]);
  return (
    <section>
      <SectionTitle icon={EyeOff}>Ẩn hoặc xoá nhóm</SectionTitle>
      <FcForm action={setGroupHidden} noSubmit>
        <input type="hidden" name="slug" value={slug} />
        <input type="hidden" name="hidden" value={hidden ? "0" : "1"} />
        <Line title="Ẩn nhóm" about={hidden ? "Đang ẩn khỏi trang chủ. Ai có đường dẫn và mã nhóm vẫn vào được." : "Đang hiện ở trang chủ."}>
          <HideSwitch on={hidden} />
        </Line>
      </FcForm>
      <Line title="Xoá nhóm" about="Mất hẳn mọi dữ liệu của nhóm." className="mt-4 border-t pt-4">
        {/* Only one filled red button at a time: once the part below is open, the last word is there */}
        <Button type="button" variant={deleting ? "destructive" : "danger"} aria-expanded={deleting} aria-controls={confirmId} onClick={() => setDeleting(!deleting)}>
          <Trash2 aria-hidden />
          Xoá nhóm
        </Button>
      </Line>
      <div ref={confirm} id={confirmId} hidden={!deleting} className="mt-4 scroll-mb-7 rounded-xl border border-dashed border-negative p-4 sm:p-5">
        {deleting ? (
          <FcForm action={deleteGroup} noSubmit closePopup>
            <input type="hidden" name="slug" value={slug} />
            <p className="text-sm">
              Xoá hẳn {memberCount} thành viên, {monthCount} tháng cùng mọi buổi chơi, khoản chi, ảnh QR và nhật ký của nhóm. <strong>Không khôi phục được.</strong>
            </p>
            <TextField
              autoFocus
              name="confirmName"
              label="Gõ lại tên nhóm để xoá"
              placeholder={name}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              autoComplete="off"
            />
            <FormActions>
              <SubmitButton variant="danger" pendingLabel="Đang xoá…" disabled={!sameName(typed, name)}>Xoá hẳn nhóm</SubmitButton>
            </FormActions>
          </FcForm>
        ) : null}
      </div>
    </section>
  );
}

/** What can be done to the group on the left, the control for it on the right */
function Line({ title, about, className, children }: { title: string; about: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("flex items-center justify-between gap-4", className)}>
      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-muted-foreground">{about}</p>
      </div>
      {children}
    </div>
  );
}

/** Saves as soon as it is switched: it submits the form around it, and stands at the new place while that runs. */
function HideSwitch({ on }: { on: boolean }) {
  const { pending } = useFormStatus();
  const shown = pending ? !on : on;
  return (
    <button
      type="submit"
      role="switch"
      aria-checked={shown}
      aria-label="Ẩn nhóm khỏi trang chủ"
      aria-busy={pending}
      // Not `disabled`: that would drop the keyboard focus on every switch
      aria-disabled={pending}
      onClick={(event) => pending && event.preventDefault()}
      className={cn("flex min-h-11 shrink-0 items-center gap-3 rounded-lg", fieldFocus)}
    >
      <span aria-hidden className="text-sm font-semibold">{shown ? "Ẩn" : "Hiện"}</span>
      <span aria-hidden className={cn(switchTrack, shown ? switchOn : switchOff)} />
    </button>
  );
}
