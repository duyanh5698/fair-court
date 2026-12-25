"use client";

import { useState } from "react";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { GENDER_LABEL } from "@/lib/fc-format";
import { fieldLabel } from "@/lib/field";
import { cn } from "@/lib/utils";

export type PickableMember = { id: string; name: string; gender: string };

/** The round badge a tick goes in, on every list where people are ticked off */
export const tickBox = "flex size-6 shrink-0 items-center justify-center rounded-full";

/** A person on such a list: a tile with a line, tinted once ticked */
export const tickTile = "rounded-lg border border-input bg-field";
export const tickTileOn = "border-primary/70 bg-brand-soft";

/** Tick people: a live count, select all, and one checkbox per member, sent as m_<memberId>. */
export function MemberPicker({ members, chosen, onChange }: { members: PickableMember[]; chosen: ReadonlySet<string>; onChange: (next: ReadonlySet<string>) => void }) {
  const all = members.length > 0 && members.every((m) => chosen.has(m.id));
  const men = members.filter((m) => chosen.has(m.id) && m.gender === "nam").length;

  function toggle(id: string) {
    const next = new Set(chosen);
    if (!next.delete(id)) next.add(id);
    onChange(next);
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          <span className="font-bold text-foreground">{chosen.size} người</span>
          {chosen.size ? ` (${men} nam, ${chosen.size - men} nữ)` : ""}
        </p>
        <Button type="button" size="sm" variant="outline" onClick={() => onChange(all ? new Set() : new Set(members.map((m) => m.id)))}>
          {all ? "Bỏ chọn tất cả" : "Chọn tất cả"}
        </Button>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2 @[80rem]:grid-cols-3">
        {members.map((m) => (
          <li key={m.id} className="min-w-0">
            <label className={cn(tickTile, "relative flex min-h-12 cursor-pointer items-center gap-3 pr-3.5 pl-3 transition-colors hover:border-foreground/45 has-checked:border-primary/70 has-checked:bg-brand-soft has-focus-visible:ring-2 has-focus-visible:ring-ring")}>
              <input type="checkbox" name={`m_${m.id}`} value="1" checked={chosen.has(m.id)} onChange={() => toggle(m.id)} className="peer sr-only" />
              <span
                aria-hidden
                className={cn(tickBox, "bg-field text-transparent ring-1 ring-foreground/45 transition-colors ring-inset peer-checked:bg-solid peer-checked:text-solid-foreground peer-checked:ring-0")}
              >
                <Check className="size-3.5" strokeWidth={3.5} />
              </span>
              <span className="min-w-0 truncate">{m.name}</span>
              <span className="ml-auto text-sm text-muted-foreground">{GENDER_LABEL[m.gender]}</span>
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}

/** The same list inside a bigger form, starting with nobody ticked */
export function MemberPickerField({ label, members }: { label: string; members: PickableMember[] }) {
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set());
  if (members.length === 0) return null;
  return (
    <fieldset className="grid min-w-0 grid-cols-1 gap-3">
      <legend className={fieldLabel}>{label}</legend>
      <MemberPicker members={members} chosen={chosen} onChange={setChosen} />
    </fieldset>
  );
}
