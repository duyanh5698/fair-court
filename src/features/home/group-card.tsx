import Link from "next/link";
import { Lock, MoveRight, Users } from "lucide-react";

import { Badge, Status } from "@/components/fc/badge";
import { IconDisc } from "@/components/fc/stat-card";
import { formatVND } from "@/lib/money";
import { monthTitle } from "@/lib/form";
import type { GroupSummary } from "@/server/data";

/**
 * One group as a card: its name beside an icon disc, who and when, and under a rule (beside it on a wide card) what it has spent so far.
 * Without `actions` the whole card opens the group; with `actions` (admin) the buttons sit at its foot instead.
 */
export function GroupCard({ summary, actions }: { summary: GroupSummary; actions?: React.ReactNode }) {
  const { group, memberCount, openMonths, latest, totalCost } = summary;
  const latestOpen = latest ? latest.status !== "settled" : false;
  const body = (
    <div className="@3xl/group:flex @3xl/group:items-center @3xl/group:gap-8">
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <IconDisc icon={Users} />
        <div className="min-w-0 flex-1">
          <p className="fc-title text-lg leading-snug wrap-anywhere">{group.name}</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm text-muted-foreground">
            {group.hidden ? <Badge tone="warning">Đã ẩn</Badge> : null}
            <span>{memberCount} người</span>
            {latest ? (
              <Status tone={latestOpen ? "brand" : "neutral"}>
                {monthTitle(latest.year, latest.month)} {latestOpen ? "đang mở" : "đã khoá"}
              </Status>
            ) : (
              <span>Chưa có tháng</span>
            )}
            {openMonths > (latestOpen ? 1 : 0) ? <span>{openMonths} tháng mở</span> : null}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-t pt-3.5 @3xl/group:mt-0 @3xl/group:items-center @3xl/group:gap-x-12 @3xl/group:border-t-0 @3xl/group:border-l @3xl/group:py-1 @3xl/group:pl-8">
        {totalCost === null ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Lock className="size-4 shrink-0" aria-hidden />
            Nhập mã nhóm để xem
          </p>
        ) : (
          <p className="leading-tight">
            <span className="block text-xs text-muted-foreground">Tổng chi các tháng</span>
            <span className="fc-numeral text-xl">{formatVND(totalCost)}</span>
          </p>
        )}
        {actions ? <div className="flex flex-wrap gap-2 max-sm:w-full max-sm:*:flex-1">{actions}</div> : <MoveRight className="size-7 shrink-0 text-primary transition-transform group-hover/card:translate-x-1" strokeWidth={1.6} aria-hidden />}
      </div>
    </div>
  );
  const card = "@container/group block h-full rounded-3xl bg-card p-5 shadow-card";
  if (actions) return <div className={card}>{body}</div>;
  return (
    <Link href={`/g/${group.slug}`} className={`group/card ${card} transition-shadow hover:shadow-float focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none`}>
      {body}
    </Link>
  );
}
