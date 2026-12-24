import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";

import { Badge } from "@/components/fc/badge";
import { Card } from "@/components/fc/card";
import { DateStub } from "@/components/fc/date-stub";
import { DateField, FcForm, SelectField, TextField, TimeFields } from "@/components/fc/form";
import { HostNotice } from "@/components/fc/host-notice";
import { PopupDialog } from "@/components/fc/popup-dialog";
import { rowArrow, rowLink } from "@/components/fc/row-list";
import { SplitFields } from "@/components/fc/split-fields";
import { MoneyAmount } from "@/components/money-amount";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { MemberPickerField } from "@/features/fc/member-picker";
import { MonthTabs } from "@/features/fc/month-tabs";
import { PaymentBadge } from "@/features/fc/payment-badge";
import { todayInVietnam } from "@/lib/dates";
import { perPersonLabel, STATUS_LABEL } from "@/lib/fc-format";
import { monthTitle, type SplitMode } from "@/lib/form";
import { formatVND } from "@/lib/money";
import { splitPlayTime } from "@/lib/play-time";
import { paymentState, sessionMoney } from "@/lib/session-money";
import { canWriteMonth } from "@/lib/rules";
import { cn } from "@/lib/utils";
import { createSession } from "@/server/actions/money";
import { loadMonthPage } from "@/server/month-page";

export const metadata = { title: "Buổi chơi" };

export default async function SessionsPage({ params }: { params: Promise<{ slug: string; ym: string }> }) {
  const { slug, ym } = await params;
  const { members, viewer, ctx } = await loadMonthPage(slug, ym);
  const perSession = new Map(ctx.ledger.days.map((d) => [d.sessionId, d]));
  const memberOptions = members.filter((m) => m.active).map((m) => ({ value: m.id, label: m.name }));
  const pickable = members.filter((m) => m.active).map((m) => ({ id: m.id, name: m.name, gender: m.gender }));
  const canWrite = canWriteMonth(viewer, ctx.month.status);
  // Sessions are mostly added on the day itself; for another month, start at its first day
  const today = todayInVietnam();
  const defaultDay = today.startsWith(`${ym}-`) ? today : `${ym}-01`;
  // New sessions start from the latest session's split and fees (or the usual 40k / 30k)
  const latest = ctx.sessions[ctx.sessions.length - 1];
  const prefill = latest
    ? { mode: latest.splitMode as SplitMode, male: latest.maleFee, female: latest.femaleFee }
    : { mode: "equal" as const, male: 40000, female: 30000 };
  // Groups usually play at the same hours
  const usualTime = splitPlayTime([...ctx.sessions].reverse().find((s) => s.timeLabel)?.timeLabel);

  const addSession = canWrite ? (
    <PopupDialog
      title="Thêm buổi chơi"
      className="sm:w-[min(94vw,640px)]"
      trigger={
        <Button size="touch">
          <Plus aria-hidden />
          Thêm buổi
        </Button>
      }
    >
      <FcForm action={createSession.bind(null, slug, ym)} closePopup submitLabel="Thêm buổi" pendingLabel="Đang thêm…">
        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
          <DateField required name="playDate" label="Ngày chơi" defaultValue={defaultDay} />
          <TimeFields required {...usualTime} />
          <TextField name="courtFee" label="Giá sân" placeholder={`Để trống: ${formatVND(ctx.month.courtFeeDefault)}`} />
          <TextField name="courtName" label="Tên sân" placeholder="Ví dụ: Sân A" />
          <div className="grid grid-cols-1 gap-5 sm:col-span-2">
            <SelectField name="hostMemberId" label="Host buổi này" options={memberOptions} defaultValue={ctx.month.hostMemberId ?? ""} placeholder="Chọn host" />
            <SplitFields defaultMode={prefill.mode} defaultPrice={prefill.male} defaultMale={prefill.male} defaultFemale={prefill.female} />
            <MemberPickerField label="Ai tham gia" members={pickable} />
          </div>
        </div>
      </FcForm>
    </PopupDialog>
  ) : null;

  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader context={monthTitle(ctx.month.year, ctx.month.month)} title="Buổi chơi" actions={ctx.sessions.length ? addSession : null} tabs={<MonthTabs />} />

      {canWrite ? null : <HostNotice slug={slug} what="Thêm buổi" closed={ctx.month.status !== "open"} />}

      {ctx.sessions.length === 0 ? (
        <Card className="grid justify-items-start gap-4">
          <p className="text-muted-foreground">Tháng này chưa có buổi nào.</p>
          {addSession}
        </Card>
      ) : (
        <Card className="overflow-hidden p-0 sm:p-0">
          <ul className="grid grid-cols-1 divide-y">
            {[...ctx.sessions].reverse().map((s) => {
              const day = perSession.get(s.id);
              const host = s.hostMemberId ? ctx.memberById.get(s.hostMemberId)?.name : null;
              const cancelled = s.status === "cancelled";
              return (
                <li key={s.id}>
                  <Link
                    href={`/g/${slug}/s/${s.id}`}
                    className={cn(rowLink, "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 px-4 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:px-6")}
                  >
                    <DateStub iso={s.playDate} today={today} className="max-sm:self-start" />
                    <div className="min-w-0">
                      <p className={cn("text-[1.0625rem] leading-snug font-bold wrap-anywhere", cancelled && "text-muted-foreground line-through decoration-1")}>
                        {s.timeLabel || s.courtName || "Buổi chơi"}
                        {s.timeLabel && s.courtName ? <span className="ml-2.5 font-normal text-muted-foreground">{s.courtName}</span> : null}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted-foreground">
                        <Badge tone={s.status === "played" ? "positive" : "neutral"}>{STATUS_LABEL[s.status]}</Badge>
                        <span className="wrap-anywhere">
                          {s.attendeeIds.length} người, sân {formatVND(s.courtFee)}, {host ? `host ${host}` : "chưa có host"}
                        </span>
                      </p>
                      {cancelled ? null : (
                        <PaymentBadge state={paymentState(s.paymentDue, sessionMoney(ctx, s).transfers, today)} due={s.paymentDue} today={today} className="mt-2" />
                      )}
                    </div>
                    {day && day.attendeeCount ? (
                      <div className="col-start-2 text-sm sm:col-start-3 sm:text-right">
                        <p className="font-semibold">{perPersonLabel(s, day)}</p>
                        <p className="text-muted-foreground">
                          Thu − Chi <MoneyAmount amount={day.feeIncome - day.dayCost} signed className="font-semibold" />
                        </p>
                      </div>
                    ) : null}
                    <ChevronRight className={cn(rowArrow, "col-start-4 row-start-1 max-sm:hidden")} aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}
