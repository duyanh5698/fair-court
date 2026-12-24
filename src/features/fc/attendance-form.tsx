"use client";

import { useState } from "react";

import { FcForm } from "@/components/fc/form";
import { SubmitButton } from "@/components/form-parts";
import { useLeaveWarning } from "@/hooks/use-leave-warning";
import type { ActionState } from "@/lib/action-state";
import { cn } from "@/lib/utils";

import { MemberPicker, type PickableMember } from "./member-picker";

type Props = {
  ym: string;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  members: PickableMember[];
  /** Who is saved as present */
  attendeeIds: string[];
};

/** Tick who came. The count follows each tap; the save bar stays in reach on phones while something is unsaved. */
export function AttendanceForm({ ym, action, members, attendeeIds }: Props) {
  const saved = new Set(attendeeIds);
  const [chosen, setChosen] = useState<ReadonlySet<string>>(saved);
  const dirty = chosen.size !== saved.size || [...chosen].some((id) => !saved.has(id));
  useLeaveWarning(dirty, "Điểm danh chưa lưu. Rời trang này?");

  if (members.length === 0) return <p className="text-sm text-muted-foreground">Nhóm chưa có thành viên. Thêm ở trang Thành viên trước.</p>;

  return (
    <FcForm action={action} noSubmit keepValues>
      <input type="hidden" name="ym" value={ym} />
      <input type="hidden" name="before" value={attendeeIds.join()} />
      <MemberPicker members={members} chosen={chosen} onChange={setChosen} />
      <div
        data-save-bar={dirty || undefined}
        className={cn(
          "flex flex-wrap items-center gap-3",
          // Above the phone's bottom navigation while there is something to save
          dirty && "sticky bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 rounded-[1rem] bg-popover p-1.5 shadow-float lg:static lg:bg-transparent lg:p-0 lg:shadow-none",
        )}
      >
        <SubmitButton disabled={!dirty} className="rounded-2xl">Lưu điểm danh</SubmitButton>
        {dirty ? <p className="pr-4 text-sm font-bold text-warning">Chưa lưu</p> : null}
      </div>
    </FcForm>
  );
}
