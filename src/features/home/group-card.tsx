import Link from "next/link";
import { ArrowRight, UsersRound } from "lucide-react";

import { ACCENTS } from "@/lib/accents";
import { formatVND } from "@/lib/money";
import { monthTitle } from "@/lib/form";
import type { GroupSummary } from "@/server/data";

const cardClass =
  "group relative flex min-h-72 flex-col justify-between overflow-hidden rounded-3xl p-6 text-white focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none";

/**
 * Group tile in the design's card style: the group's accent as the cover, white text on it.
 * Without `actions` the whole tile opens the group; with `actions` (admin) the buttons sit at the bottom instead.
 */
export function GroupCard({ summary, actions }: { summary: GroupSummary; actions?: React.ReactNode }) {
  // White text needs the deep tone behind it; the bright swatch only reaches 2:1
  const accent = ACCENTS.find((a) => a.id === summary.group.accent) ?? ACCENTS[0];
  const { group } = summary;
  const style = { background: `linear-gradient(145deg, ${accent.deep}, color-mix(in oklab, ${accent.deep} 70%, black))` };
  if (actions) {
    return (
      <div className={cardClass} style={style}>
        <CardBody summary={summary} />
        <div className="relative mt-4 flex flex-wrap gap-2">{actions}</div>
      </div>
    );
  }
  return (
    <Link href={`/g/${group.slug}`} className={cardClass} style={style}>
      <CardBody summary={summary} arrow />
    </Link>
  );
}

function CardBody({ summary, arrow = false }: { summary: GroupSummary; arrow?: boolean }) {
  const { group, memberCount, openMonths, latest, totalCost } = summary;
  return (
    <>
      <span aria-hidden className="absolute -top-16 -right-10 size-56 rounded-full bg-white/15" />
      <span aria-hidden className="absolute top-24 -left-12 size-40 rounded-full bg-white/10" />
      <span className="relative inline-flex w-fit items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#0B5C41]">
        <span className="size-1.5 rounded-full bg-brand" aria-hidden />
        {latest ? `${monthTitle(latest.year, latest.month)} · ${latest.status === "settled" ? "đã khoá" : "đang mở"}` : "Chưa có tháng"}
      </span>
      <div className="relative space-y-3">
        <p className="line-clamp-2 font-heading text-2xl font-bold leading-snug [text-shadow:0_0_18px_rgba(0,0,0,0.25)]">{group.name}</p>
        <div className="flex items-center justify-between gap-3 text-sm font-semibold">
          <span className="flex items-center gap-1.5">
            <UsersRound className="size-4" aria-hidden />
            {memberCount} người
          </span>
          <span>{openMonths > 0 ? `${openMonths} tháng mở` : ""}</span>
        </div>
        <div className="flex items-center justify-between border-t border-white/25 pt-3 text-sm">
          <span className="text-white/80">{totalCost === null ? "Nhập mã nhóm để xem" : "Tổng chi các tháng"}</span>
          <span className="flex items-center gap-2 font-bold">
            {totalCost === null ? null : formatVND(totalCost)}
            {arrow ? <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden /> : null}
          </span>
        </div>
      </div>
    </>
  );
}
