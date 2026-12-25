"use client";

import { Check, LoaderCircle } from "lucide-react";

import { useToastActionState } from "@/components/form-parts";
import type { ActionState } from "@/lib/action-state";
import { formatVND } from "@/lib/money";
import type { HostTransfer } from "@/lib/session-money";
import { cn } from "@/lib/utils";

import { tickBox, tickTile, tickTileOn } from "./member-picker";

type Line = HostTransfer & { name: string };
type Action = (state: ActionState, formData: FormData) => Promise<ActionState>;
type Props = {
  ym: string;
  hostName: string;
  transfers: Line[];
  /** Hosts tap a person to mark them; everyone else only reads */
  canMark: boolean;
  action: Action;
};

/** Which way money goes: what is still open decides, else what was marked */
const toHost = (t: HostTransfer) => (t.need - t.paid || t.paid) > 0;
const isDone = (t: HostTransfer) => t.need === t.paid;

/** Who settled with the session's host: people who pay their share, and people the host pays back. */
export function TransferList({ hostName, transfers, ...row }: Props) {
  const groups = [
    { title: `Chuyển cho host ${hostName}`, verb: "chuyển", lines: transfers.filter(toHost) },
    { title: `Nhận lại từ host ${hostName}`, verb: "nhận", lines: transfers.filter((t) => !toHost(t)) },
  ].filter((g) => g.lines.length);
  return (
    <div className="grid grid-cols-1 gap-6">
      {groups.map(({ title, verb, lines }) => {
        const done = lines.filter(isDone).length;
        const left = lines.reduce((sum, t) => sum + Math.abs(t.need - t.paid), 0);
        return (
          <section key={verb} className="grid grid-cols-1 gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="flex items-center gap-2.5 font-bold before:h-4 before:w-1 before:rounded-full before:bg-solid">{title}</h3>
              <p className="text-sm text-muted-foreground" aria-live="polite">
                <span className={cn("font-bold", left ? "text-foreground" : "text-positive")}>
                  {done}/{lines.length} đã {verb}
                </span>
                {left ? `, còn ${formatVND(left)}` : ""}
              </p>
            </div>
            <ul className="grid gap-2 sm:grid-cols-2 @[80rem]:grid-cols-3">
              {lines.map((t) => (
                <li key={t.memberId} className="min-w-0">
                  <TransferRow {...row} transfer={t} verb={verb} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function TransferRow({ ym, transfer: t, verb, canMark, action }: Pick<Props, "ym" | "canMark" | "action"> & { transfer: Line; verb: string }) {
  const [, formAction, pending] = useToastActionState(action);
  const done = isDone(t);
  // The cost or the attendance changed after the mark
  const earlier = !done && t.paid ? `trước đó đã ${t.paid > 0 ? "chuyển" : "nhận"} ${formatVND(Math.abs(t.paid))}` : null;
  const tile = cn(tickTile, "flex min-h-15 w-full items-center gap-3 py-2 pr-3.5 text-left", done && tickTileOn, canMark ? "pl-3" : "pl-3.5");
  const text = (
    // The amount goes under the name: names must stay readable when two tiles share a row
    <span className="min-w-0 flex-1">
      <span className="line-clamp-2 wrap-anywhere">{t.name}</span>
      <span className="flex flex-wrap gap-x-2 text-sm text-muted-foreground">
        <span className="font-bold text-foreground tabular">{formatVND(Math.abs(done ? t.paid : t.need - t.paid))}</span>
        {/* On a button the pressed state already says it */}
        <span aria-hidden={canMark && !earlier}>{earlier ?? `${done ? "đã" : "chưa"} ${verb}`}</span>
      </span>
    </span>
  );
  if (!canMark) return <div className={tile}>{text}</div>;

  return (
    <form action={formAction}>
      <input type="hidden" name="ym" value={ym} />
      <input type="hidden" name="memberId" value={t.memberId} />
      <input type="hidden" name="done" value={done ? "0" : "1"} />
      <input type="hidden" name="seen" value={`${t.need},${t.paid}`} />
      <button
        type="submit"
        aria-pressed={done}
        aria-busy={pending}
        // Not `disabled`: that would drop the keyboard focus on every mark
        aria-disabled={pending}
        onClick={(event) => pending && event.preventDefault()}
        className={cn(tile, "transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", !done && "hover:border-foreground/45")}
      >
        <span
          aria-hidden
          className={cn(tickBox, pending ? "text-muted-foreground" : done ? "bg-solid text-solid-foreground" : "bg-field ring-1 ring-foreground/45 ring-inset")}
        >
          {pending ? <LoaderCircle className="size-5 animate-spin" /> : done ? <Check className="size-3.5" strokeWidth={3.5} /> : null}
        </span>
        {text}
      </button>
    </form>
  );
}
