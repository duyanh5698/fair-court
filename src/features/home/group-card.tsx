import Link from "next/link";
import { ChevronRight, Lock } from "lucide-react";

import { Status } from "@/components/fc/badge";
import { formatVND } from "@/lib/money";
import { monthTitle } from "@/lib/form";
import type { GroupSummary } from "@/server/data";

/**
 * One group as a line of the list: its name, who and when, and what it has spent so far.
 * Without `actions` the whole line opens the group; with `actions` (admin) the buttons sit at its end instead.
 */
export function GroupCard({ summary, actions }: { summary: GroupSummary; actions?: React.ReactNode }) {
  const { group, memberCount, openMonths, latest, totalCost } = summary;
  const latestOpen = latest ? latest.status !== "settled" : false;
  const body = (
    <>
      <div className="min-w-0 flex-1 basis-64">
        <p className="fc-title text-xl leading-snug wrap-anywhere">{group.name}</p>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span>{memberCount} người</span>
          {latest ? (
            <Status tone={latestOpen ? "brand" : "neutral"} className="font-normal text-muted-foreground">
              {monthTitle(latest.year, latest.month)} {latestOpen ? "đang mở" : "đã khoá"}
            </Status>
          ) : (
            <span>Chưa có tháng</span>
          )}
          {openMonths > (latestOpen ? 1 : 0) ? <span>{openMonths} tháng mở</span> : null}
        </p>
      </div>
      {totalCost === null ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Lock className="size-4 shrink-0" aria-hidden />
          Nhập mã nhóm để xem
        </p>
      ) : (
        <p className="flex items-baseline justify-between gap-3 leading-tight max-sm:w-full sm:block sm:text-right">
          <span className="block text-sm text-muted-foreground">Tổng chi các tháng</span>
          <span className="fc-numeral text-xl">{formatVND(totalCost)}</span>
        </p>
      )}
    </>
  );
  const row = "flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-5 sm:px-6";
  if (actions) {
    return (
      <div className={row}>
        {body}
        <div className="flex flex-wrap gap-2 max-sm:w-full">{actions}</div>
      </div>
    );
  }
  return (
    <Link
      href={`/g/${group.slug}`}
      className={`group ${row} transition-colors hover:bg-tile focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset`}
    >
      {body}
      <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 max-sm:hidden" aria-hidden />
    </Link>
  );
}
