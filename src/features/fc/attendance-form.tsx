"use client";

import { useState } from "react";

import { FcForm } from "@/components/fc/form";
import { SubmitButton } from "@/components/form-parts";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/action-state";
import { GENDER_LABEL } from "@/lib/fc-format";
import { cn } from "@/lib/utils";

type Props = {
  ym: string;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  members: { id: string; name: string; gender: string }[];
  /** Who is saved as present */
  attendeeIds: string[];
};

/** Tick who came. The count follows each tap; the save bar stays in reach on phones while something is unsaved. */
export function AttendanceForm({ ym, action, members, attendeeIds }: Props) {
  const saved = new Set(attendeeIds);
  const [chosen, setChosen] = useState<ReadonlySet<string>>(saved);
  const dirty = chosen.size !== saved.size || [...chosen].some((id) => !saved.has(id));
  const all = members.length > 0 && members.every((m) => chosen.has(m.id));
  const men = members.filter((m) => chosen.has(m.id) && m.gender === "nam").length;

  function toggle(id: string) {
    const next = new Set(chosen);
    if (!next.delete(id)) next.add(id);
    setChosen(next);
  }

  if (members.length === 0) return <p className="text-sm text-muted-foreground">Nhóm chưa có thành viên. Thêm ở trang Thành viên trước.</p>;

  return (
    <FcForm action={action} noSubmit keepValues>
      <input type="hidden" name="ym" value={ym} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="tabular text-sm text-muted-foreground" aria-live="polite">
          <span className="font-semibold text-foreground">{chosen.size} người</span>
          {chosen.size ? ` (${men} nam, ${chosen.size - men} nữ)` : ""}
        </p>
        <Button type="button" size="sm" variant="outline" onClick={() => setChosen(all ? new Set() : new Set(members.map((m) => m.id)))}>
          {all ? "Bỏ chọn tất cả" : "Chọn tất cả"}
        </Button>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {members.map((m) => (
          <li key={m.id}>
            <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border bg-background px-3 transition-colors hover:bg-panel has-checked:border-primary has-checked:bg-brand-soft has-focus-visible:ring-2 has-focus-visible:ring-ring">
              <input type="checkbox" name={`m_${m.id}`} value="1" checked={chosen.has(m.id)} onChange={() => toggle(m.id)} className="size-5 accent-primary outline-none" />
              <span className="min-w-0 truncate font-semibold">{m.name}</span>
              <span className="ml-auto text-xs text-muted-foreground">{GENDER_LABEL[m.gender]}</span>
            </label>
          </li>
        ))}
      </ul>
      <div
        className={cn(
          "flex flex-wrap items-center gap-3",
          // Above the phone's bottom navigation while there is something to save
          dirty && "sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 rounded-2xl border bg-card p-2 shadow-lg lg:static lg:border-0 lg:p-0 lg:shadow-none",
        )}
      >
        <SubmitButton disabled={!dirty}>Lưu điểm danh</SubmitButton>
        {dirty ? <p className="text-sm font-semibold text-warning">Chưa lưu</p> : null}
      </div>
    </FcForm>
  );
}
