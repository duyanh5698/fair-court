import Link from "next/link";

import { Card, SectionTitle } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { FormSelect } from "@/components/form-select";
import { DatePicker } from "@/components/date-picker";
import { MonthNav } from "@/components/fc/month-nav";
import { MoneyAmount } from "@/components/money-amount";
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
  const isOpen = ctx.month.status === "open";
  const firstDay = `${ctx.month.year}-${String(ctx.month.month).padStart(2, "0")}-01`;

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm text-muted-foreground">{ctx.group.name}</p>
        <h1 className="font-heading text-3xl font-bold">Buổi chơi theo ngày</h1>
      </div>
      <MonthNav slug={slug} ym={ym} active="/sessions" />

      <Card>
        <SectionTitle>Các buổi</SectionTitle>
        {ctx.sessions.length === 0 ? (
          <p className="text-muted-foreground">Chưa có buổi nào. Thêm buổi đầu tiên bên dưới.</p>
        ) : (
          <ul className="grid gap-3">
            {ctx.sessions.map((s) => {
              const day = perSession.get(s.id);
              const host = s.hostMemberId ? ctx.memberById.get(s.hostMemberId)?.name : null;
              return (
                <li key={s.id}>
                  <Link
                    href={`/g/${slug}/s/${s.id}`}
                    className="grid gap-2 rounded-2xl border bg-background p-4 transition-colors hover:bg-brand-soft sm:grid-cols-[1fr_auto] sm:items-center"
                  >
                    <div>
                      <p className="font-heading text-lg font-bold">
                        {weekdayDate(s.playDate)}
                        {s.courtName ? <span className="font-normal text-muted-foreground"> · {s.courtName}</span> : null}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {STATUS_LABEL[s.status]} · {s.attendeeIds.length} người · sân {formatVND(s.courtFee)}
                        {host ? ` · host ${host}` : " · chưa có host"}
                      </p>
                    </div>
                    {day && day.attendeeCount ? (
                      <div className="text-left text-sm sm:text-right">
                        <p className="text-muted-foreground">Chi/người (thực tế)</p>
                        <p className="font-semibold">{formatVND(Math.round(day.dayCost / day.attendeeCount))}</p>
                        <p className="text-xs text-muted-foreground">
                          Thu − Chi (cố định): <MoneyAmount amount={day.feeIncome - day.dayCost} signed />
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

      {isOpen ? (
        <Card>
          <SectionTitle>Thêm buổi</SectionTitle>
          <FcForm action={createSession.bind(null, slug, ym)} submitLabel="Thêm buổi" pendingLabel="Đang thêm…">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <span className="text-sm font-semibold">Ngày chơi</span>
                <DatePicker id="playDate" name="playDate" defaultValue={firstDay} />
              </div>
              <TextField name="courtName" label="Sân (tuỳ chọn)" placeholder="Ví dụ: Sân A" />
              <TextField name="courtFee" label="Giá sân buổi này" placeholder={formatVND(ctx.month.courtFeeDefault)} hint="Để trống dùng giá mặc định của tháng." />
              <div className="grid gap-1.5">
                <label htmlFor="hostMemberId" className="text-sm font-semibold">Host buổi này</label>
                <FormSelect
                  id="hostMemberId"
                  name="hostMemberId"
                  options={memberOptions}
                  defaultValue={ctx.month.hostMemberId ?? viewer.memberId ?? ""}
                  placeholder="Chọn host"
                />
              </div>
            </div>
          </FcForm>
        </Card>
      ) : (
        <p className="text-sm text-muted-foreground">Tháng đã khoá, không thêm buổi mới.</p>
      )}
    </div>
  );
}
