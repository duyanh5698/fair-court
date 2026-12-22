import Link from "next/link";
import { Plus } from "lucide-react";

import { Card } from "@/components/fc/card";
import { DateField, FcForm, SelectField, TextField } from "@/components/fc/form";
import { HostNotice } from "@/components/fc/host-notice";
import { PopupDialog } from "@/components/fc/popup-dialog";
import { SplitFields } from "@/components/fc/split-fields";
import { MoneyAmount } from "@/components/money-amount";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { todayInVietnam } from "@/lib/dates";
import { perPersonLabel, STATUS_LABEL, weekdayDate } from "@/lib/fc-format";
import { monthTitle, type SplitMode } from "@/lib/form";
import { formatVND } from "@/lib/money";
import { canWriteMonth } from "@/lib/rules";
import { createSession } from "@/server/actions/money";
import { loadMonthPage } from "@/server/month-page";

export const metadata = { title: "Buổi chơi" };

export default async function SessionsPage({ params }: { params: Promise<{ slug: string; ym: string }> }) {
  const { slug, ym } = await params;
  const { members, viewer, ctx } = await loadMonthPage(slug, ym);
  const perSession = new Map(ctx.ledger.days.map((d) => [d.sessionId, d]));
  const memberOptions = members.filter((m) => m.active).map((m) => ({ value: m.id, label: m.name }));
  const canWrite = canWriteMonth(viewer, ctx.month.status);
  // Sessions are mostly added on the day itself; for another month, start at its first day
  const today = todayInVietnam();
  const defaultDay = today.startsWith(`${ym}-`) ? today : `${ym}-01`;
  // New sessions start from the latest session's split and fees (or the usual 40k / 30k)
  const latest = ctx.sessions[ctx.sessions.length - 1];
  const prefill = latest
    ? { mode: latest.splitMode as SplitMode, male: latest.maleFee, female: latest.femaleFee }
    : { mode: "equal" as const, male: 40000, female: 30000 };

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
        <div className="grid gap-4 sm:grid-cols-2">
          <DateField name="playDate" label="Ngày chơi" defaultValue={defaultDay} />
          <SelectField name="hostMemberId" label="Host buổi này" options={memberOptions} defaultValue={ctx.month.hostMemberId ?? ""} placeholder="Chọn host" />
          <TextField name="courtFee" label="Giá sân" placeholder={`Để trống: ${formatVND(ctx.month.courtFeeDefault)}`} />
          <TextField name="courtName" label="Tên sân (không bắt buộc)" placeholder="Ví dụ: Sân A" />
          <div className="sm:col-span-2">
            <SplitFields defaultMode={prefill.mode} defaultPrice={prefill.male} defaultMale={prefill.male} defaultFemale={prefill.female} />
          </div>
        </div>
      </FcForm>
    </PopupDialog>
  ) : null;

  return (
    <div className="grid gap-6">
      <PageHeader context={`${ctx.group.name} · ${monthTitle(ctx.month.year, ctx.month.month)}`} title="Buổi chơi" actions={ctx.sessions.length ? addSession : null} />

      {canWrite ? null : <HostNotice slug={slug} what="Thêm buổi" closed={ctx.month.status !== "open"} />}

      {ctx.sessions.length === 0 ? (
        <Card className="grid justify-items-start gap-4">
          <p className="text-muted-foreground">Tháng này chưa có buổi nào.</p>
          {addSession}
        </Card>
      ) : (
        <ul className="grid gap-3">
          {[...ctx.sessions].reverse().map((s) => {
            const day = perSession.get(s.id);
            const host = s.hostMemberId ? ctx.memberById.get(s.hostMemberId)?.name : null;
            return (
              <li key={s.id}>
                <Link
                  href={`/g/${slug}/s/${s.id}`}
                  className="grid gap-2 rounded-2xl bg-card p-4 transition-colors hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:grid-cols-[1fr_auto] sm:items-center sm:px-5 dark:border"
                >
                  <div className="min-w-0">
                    <p className="font-heading text-lg font-bold">
                      {weekdayDate(s.playDate)}
                      {s.courtName ? <span className="font-normal text-muted-foreground"> · {s.courtName}</span> : null}
                    </p>
                    <p className="tabular text-sm text-muted-foreground">
                      {STATUS_LABEL[s.status]} · {s.attendeeIds.length} người · sân {formatVND(s.courtFee)} · {host ? `host ${host}` : "chưa có host"}
                    </p>
                  </div>
                  {day && day.attendeeCount ? (
                    <div className="tabular text-sm sm:text-right">
                      <p className="font-bold">{perPersonLabel(s, day)}</p>
                      <p className="text-muted-foreground">
                        Thu − Chi: <MoneyAmount amount={day.feeIncome - day.dayCost} signed />
                      </p>
                    </div>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
