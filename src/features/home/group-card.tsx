import Link from "next/link";
import { ArrowRight, UsersRound } from "lucide-react";

import { formatVND } from "@/lib/money";
import { monthTitle } from "@/lib/form";
import type { GroupSummary } from "@/server/data";

const cardClass =
  "cover group relative flex h-full min-h-72 flex-col overflow-hidden rounded-3xl p-6 text-white focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none";

/**
 * Group tile: a cover in the interface colour, white text on it.
 * Without `actions` the whole tile opens the group; with `actions` (admin) the buttons sit at the bottom instead.
 */
export function GroupCard({ summary, actions }: { summary: GroupSummary; actions?: React.ReactNode }) {
  const { group } = summary;
  if (actions) {
    return (
      <div className={`${cardClass} sm:min-h-84`}>
        <CardBody summary={summary} />
        <div className="relative mt-6 flex flex-wrap gap-2">{actions}</div>
      </div>
    );
  }
  return (
    <Link href={`/g/${group.slug}`} className={cardClass}>
      <CardBody summary={summary} arrow />
    </Link>
  );
}

function CardBody({ summary, arrow = false }: { summary: GroupSummary; arrow?: boolean }) {
  const { group, memberCount, openMonths, latest, totalCost } = summary;
  return (
    <>
      <span className="relative inline-flex w-fit items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-[#17191C]">
        {latest ? `${monthTitle(latest.year, latest.month)} · ${latest.status === "settled" ? "đã khoá" : "đang mở"}` : "Chưa có tháng"}
      </span>
      {/* Starts below the light of the cover */}
      <div className="relative mt-auto space-y-3 pt-20">
        <p className="line-clamp-2 text-2xl leading-snug tracking-tight">{group.name}</p>
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="flex items-center gap-1.5">
            <UsersRound className="size-4" aria-hidden />
            {memberCount} người
          </span>
          <span>{openMonths > 0 ? `${openMonths} tháng mở` : ""}</span>
        </div>
        <div className="flex items-center justify-between border-t border-white/20 pt-3 text-sm">
          <span>{totalCost === null ? "Nhập mã nhóm để xem" : "Tổng chi các tháng"}</span>
          <span className="flex items-center gap-2 text-base font-medium">
            {totalCost === null ? null : formatVND(totalCost)}
            {arrow ? <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden /> : null}
          </span>
        </div>
      </div>
    </>
  );
}
