import Link from "next/link";

import { Card, SectionTitle } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { HostNotice } from "@/components/fc/host-notice";
import { FormSelect } from "@/components/form-select";
import { SplitFields } from "@/components/fc/split-fields";
import { DatePicker } from "@/components/date-picker";
import { MoneyAmount } from "@/components/money-amount";
import { canWriteMonth } from "@/lib/rules";
import { createSession } from "@/server/actions/money";
import { loadMonthPage } from "@/server/month-page";
import { STATUS_LABEL, weekdayDate } from "@/lib/fc-format";
import { formatVND } from "@/lib/money";

export const metadata = { title: "Buổi chơi" };

export default async function SessionsPage({ params }: { params: Promise<{ slug: string; ym: string }> }) {
  const { slug, ym } = await params;
  const { members, viewer, ctx } = await loadMonthPage(slug, ym);
  const perSession = new Map(ctx.ledger.days.map((d) => [d.sessionId, d]));
  const memberOptions = members.filter((m) => m.active).map((m) => ({ value: m.id, label: m.name }));
  const canWrite = canWriteMonth(viewer, ctx.month.status);
  const firstDay = `${ctx.month.year}-${String(ctx.month.month).padStart(2, "0")}-01`;
  // New sessions start from the latest session's split and fees (or the usual 40k / 30k)
  const latest = ctx.sessions[ctx.sessions.length - 1];
  const prefill = latest
    ? { mode: latest.splitMode as "equal" | "gender", male: latest.maleFee, female: latest.femaleFee }
    : { mode: "equal" as const, male: 40000, female: 30000 };

  return (
    <div className="grid gap-8">
      <header className="space-y-1">
        <p className="text-sm text-muted-foreground">{ctx.group.name} · tháng {ctx.month.month}/{ctx.month.year}</p>
        <h1 className="font-heading text-3xl font-bold">Buổi chơi</h1>
        <p className="text-sm text-muted-foreground">Mỗi dòng là một buổi. Bấm vào để xem ai có mặt và ai ứng tiền.</p>
      </header>

      <Card>
        <SectionTitle>Các buổi</SectionTitle>
        {ctx.sessions.length === 0 ? (
          <p className="text-muted-foreground">Chưa có buổi nào.</p>
        ) : (
          <ul className="grid gap-3">
            {ctx.sessions.map((s) => {
              const day = perSession.get(s.id);
              const host = s.hostMemberId ? ctx.memberById.get(s.hostMemberId)?.name : null;
              return (
                <li key={s.id}>
                  <Link
                    href={`/g/${slug}/s/${s.id}`}
                    className="grid gap-2 rounded-[20px] border bg-background p-4 transition-colors hover:bg-brand-soft sm:grid-cols-[1fr_auto] sm:items-center"
                  >
                    <div>
                      <p className="font-heading text-lg font-bold">
                        {weekdayDate(s.playDate)}
                        {s.courtName ? <span className="font-normal text-muted-foreground"> · {s.courtName}</span> : null}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {STATUS_LABEL[s.status]} · {s.attendeeIds.length} người · sân {formatVND(s.courtFee)} · {host ? `host ${host}` : "chưa có host"}
                      </p>
                    </div>
                    {day && day.attendeeCount ? (
                      <div className="text-left text-sm sm:text-right">
                        <p className="text-muted-foreground">Mỗi người (chia thực tế)</p>
                        <p className="text-lg font-bold">{formatVND(Math.round(day.dayCost / day.attendeeCount))}</p>
                        <p className="text-xs text-muted-foreground">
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
      </Card>

      {canWrite ? (
        <Card>
          <SectionTitle>Thêm buổi mới</SectionTitle>
          <FcForm action={createSession.bind(null, slug, ym)} submitLabel="Thêm buổi" pendingLabel="Đang thêm…">
            <div className="grid items-start gap-x-4 gap-y-5 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <span className="text-sm font-semibold">Ngày chơi</span>
                <DatePicker id="playDate" name="playDate" defaultValue={firstDay} />
              </div>
              <TextField name="courtName" label="Tên sân (không bắt buộc)" placeholder="Ví dụ: Sân A" />
              <TextField name="courtFee" label="Giá sân buổi này" placeholder={`Để trống: ${formatVND(ctx.month.courtFeeDefault)}`} />
              <div className="sm:col-span-2">
                <SplitFields defaultMode={prefill.mode} defaultPrice={prefill.male} defaultMale={prefill.male} defaultFemale={prefill.female} />
              </div>
              <div className="grid gap-1.5">
                <span className="text-sm font-semibold">Host buổi này</span>
                <FormSelect id="hostMemberId" name="hostMemberId" options={memberOptions} defaultValue={ctx.month.hostMemberId ?? ""} placeholder="Chọn host" />
              </div>
            </div>
          </FcForm>
        </Card>
      ) : (
        <HostNotice slug={slug} what="Thêm buổi" closed={ctx.month.status !== "open"} />
      )}
    </div>
  );
}
