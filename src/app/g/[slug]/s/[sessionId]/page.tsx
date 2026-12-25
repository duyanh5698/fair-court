import Link from "next/link";
import { ArrowLeftRight, CalendarDays, Info, Pencil, QrCode, ReceiptText, Undo2, Users } from "lucide-react";
import { notFound } from "next/navigation";

import { Badge, KindTag, Status } from "@/components/fc/badge";
import { Banner } from "@/components/fc/banner";
import { InfoRow, InfoTable } from "@/components/fc/bill";
import { Card, SectionTitle, SubTitle } from "@/components/fc/card";
import { FcForm, FormActions, SelectField, TextField, TimeFields } from "@/components/fc/form";
import { HostNotice } from "@/components/fc/host-notice";
import { PopupDialog } from "@/components/fc/popup-dialog";
import { headerRoom } from "@/components/header-tools";
import { BackLink } from "@/components/page-header";
import { AttendanceForm } from "@/features/fc/attendance-form";
import { AddExpenseDialog } from "@/features/fc/add-expense-dialog";
import { PaymentNotice } from "@/features/fc/payment-notice";
import { TransferList } from "@/features/fc/transfer-list";
import { QrTile } from "@/components/fc/qr-tile";
import { ConfirmSubmitButton, SubmitButton } from "@/components/form-parts";
import { Button } from "@/components/ui/button";
import { SplitFields } from "@/components/fc/split-fields";
import { MoneyAmount } from "@/components/money-amount";
import { GENDER_LABEL, CATEGORY_LABEL, STATUS_LABEL, weekdayDate } from "@/lib/fc-format";
import { todayInVietnam } from "@/lib/dates";
import { formatVND } from "@/lib/money";
import { splitPlayTime } from "@/lib/play-time";
import { paymentState, sessionMoney } from "@/lib/session-money";
import { sessionStamp } from "@/lib/session-stamp";
import { canWriteMonth } from "@/lib/rules";
import { monthTitle, ymLabel, type SplitMode } from "@/lib/form";
import { cn } from "@/lib/utils";
import { deleteSession, markTransfer, saveAttendance, updateSession } from "@/server/actions/money";
import { findMonthById, findSession, loadGroupQrScope } from "@/server/data";
import { loadMonthPage } from "@/server/month-page";
import { viewerCanSeeQr } from "@/server/qr-visibility";

export const metadata = { title: "Chi tiết buổi" };

export default async function SessionDetail({ params }: { params: Promise<{ slug: string; sessionId: string }> }) {
  const { slug, sessionId } = await params;
  const row = await findSession(sessionId);
  if (!row) notFound();
  const monthRow = await findMonthById(row.monthId);
  if (!monthRow) notFound();
  const { ctx, viewer, members } = await loadMonthPage(slug, ymLabel(monthRow.year, monthRow.month));
  const s = ctx.sessions.find((x) => x.id === sessionId);
  if (!s) notFound();

  const ym = ymLabel(ctx.month.year, ctx.month.month);
  const day = ctx.ledger.days.find((d) => d.sessionId === sessionId);
  const canWrite = canWriteMonth(viewer, ctx.month.status);
  const nameOf = (id: string | null) => (id ? (ctx.memberById.get(id)?.name ?? "") : "");
  const sessionExpenses = ctx.expenses.filter((e) => e.sessionId === sessionId);
  const attendeeIds = new Set(s.attendeeIds);
  // Who paid what for THIS session, and what that leaves to settle with the host
  const money = sessionMoney(ctx, s);
  const transfers = money.transfers
    .map((t) => ({ ...t, name: nameOf(t.memberId) }))
    .sort((a, b) => a.name.localeCompare(b.name, "vi"));
  const today = todayInVietnam();
  const payment = paymentState(s.paymentDue, money.transfers, today);
  const spendRows = money.lines
    .map((l) => ({ ...l, diff: l.spent - l.owed }))
    // Host first, then everyone else by name
    .sort((a, b) => Number(b.id === s.hostMemberId) - Number(a.id === s.hostMemberId) || nameOf(a.id).localeCompare(nameOf(b.id), "vi"));
  const totalOwed = spendRows.reduce((sum, r) => sum + r.owed, 0);
  const totalSpent = spendRows.reduce((sum, r) => sum + r.spent, 0);
  const scope = await loadGroupQrScope(ctx.group.id);
  const memberOptions = members.filter((m) => m.active || m.id === s.hostMemberId).map((m) => ({ value: m.id, label: m.active ? m.name : `${m.name} (đã nghỉ)` }));
  const attended = s.attendeeIds.map((id) => ctx.memberById.get(id)).filter(Boolean) as typeof members;
  const hostQr = s.hostMemberId ? scope.qr.find((q) => q.memberId === s.hostMemberId && q.kind === "host") : undefined;
  const host = s.hostMemberId ? ctx.memberById.get(s.hostMemberId) : undefined;
  const payerIds = Array.from(new Set(sessionExpenses.map((e) => e.payerMemberId).filter((x): x is string => !!x)));
  const canSeePayerQr = viewerCanSeeQr(viewer, "payer");

  // Members who left the group stay listed on sessions they played, so saving keeps them
  const rollCall = members.filter((m) => m.active || attendeeIds.has(m.id)).map((m) => ({ id: m.id, name: m.name, gender: m.gender }));

  const editSession = canWrite ? (
    <PopupDialog
      title="Sửa buổi"
      className="sm:w-[min(94vw,640px)]"
      trigger={
        <Button variant="outline">
          <Pencil aria-hidden />
          Sửa buổi
        </Button>
      }
    >
      <FcForm action={updateSession.bind(null, slug, sessionId)} noSubmit closePopup>
        <input type="hidden" name="ym" value={ym} />
        <input type="hidden" name="seen" value={sessionStamp(s)} />
        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
          <TimeFields {...splitPlayTime(s.timeLabel)} />
          <SelectField name="status" label="Trạng thái" options={["planned", "played", "cancelled"].map((value) => ({ value, label: STATUS_LABEL[value] }))} defaultValue={s.status} />
          <TextField required name="courtFee" label="Giá sân" defaultValue={String(s.courtFee)} />
          <TextField name="courtName" label="Tên sân" defaultValue={s.courtName ?? ""} />
          <div className="sm:col-span-2">
            <SelectField name="hostMemberId" label="Host" options={memberOptions} defaultValue={s.hostMemberId ?? ""} placeholder="Chưa có host" />
          </div>
        </div>
        <SplitFields defaultMode={s.splitMode as SplitMode} defaultPrice={s.maleFee} defaultMale={s.maleFee} defaultFemale={s.femaleFee} />
        <FormActions
          sticky
          aside={
            <ConfirmSubmitButton form="session-delete" confirmLabel={attended.length ? `Xoá cả điểm danh ${attended.length} người?` : "Xoá hẳn buổi này?"}>
              Xoá buổi
            </ConfirmSubmitButton>
          }
        >
          <SubmitButton>Lưu buổi</SubmitButton>
        </FormActions>
      </FcForm>
      <FcForm id="session-delete" action={deleteSession.bind(null, slug, sessionId)} noSubmit className="mt-9 not-has-[[role=alert]]:hidden">
        <input type="hidden" name="ym" value={ym} />
      </FcForm>
    </PopupDialog>
  ) : null;

  const splitText =
    s.splitMode === "gender"
      ? `Nam ${formatVND(s.maleFee)}, nữ ${formatVND(s.femaleFee)}`
      : s.splitMode === "total"
        ? "Chia đều tổng chi của buổi (tiền sân + các khoản chi của buổi), chia cho người có mặt"
        : `Chia đều, mỗi người ${formatVND(s.maleFee)}`;

  return (
    <div className="grid grid-cols-1 gap-6">
      <header className="grid grid-cols-1 gap-2">
        <p className={cn("flex items-center", headerRoom)}>
          <BackLink href={`/g/${slug}/m/${ym}/sessions`}>Các buổi {monthTitle(ctx.month.year, ctx.month.month).toLowerCase()}</BackLink>
        </p>
        <Banner
          icon={CalendarDays}
          eyebrow={
            <>
              {monthTitle(ctx.month.year, ctx.month.month)}
              <Status tone={s.status === "played" ? "positive" : s.status === "cancelled" ? "neutral" : "brand"}>{STATUS_LABEL[s.status]}</Status>
            </>
          }
          title={
            <>
              {weekdayDate(s.playDate)}
              {s.timeLabel ? <>, <span className="inline-block">{s.timeLabel}</span></> : null}
            </>
          }
          sub={s.courtName}
          action={editSession}
        />
      </header>

      {/* Before the host asks, there is only something to say while people owe money and the month is open */}
      {host && (s.paymentDue ? payment.kind !== "none" : payment.waiting && ctx.month.status === "open") ? (
        <PaymentNotice slug={slug} sessionId={sessionId} ym={ym} due={s.paymentDue} today={today} state={payment} canAsk={canWrite} amountsHref="#chuyen-tien" />
      ) : null}

      {!canWrite ? <HostNotice slug={slug} what="Điểm danh và ghi chi" closed={ctx.month.status !== "open"} /> : null}

      <div className="grid grid-cols-1 gap-6 @4xl:grid-cols-[1.6fr_1fr] @[80rem]:grid-cols-[minmax(0,1fr)_28rem]">
        <div className="grid min-w-0 grid-cols-1 content-start gap-6">
          <Card>
            <SectionTitle icon={Users}>Ai có mặt</SectionTitle>
            {canWrite ? (
              <AttendanceForm key={[...attendeeIds].sort().join()} ym={ym} action={saveAttendance.bind(null, slug, sessionId)} members={rollCall} attendeeIds={s.attendeeIds} />
            ) : attended.length ? (
              <ul className="flex flex-wrap gap-2">
                {attended.map((m) => (
                  <li key={m.id} className="max-w-full rounded-full border border-input bg-card px-3.5 py-1.5 text-sm wrap-anywhere">
                    {m.name} <span className="ml-1 text-muted-foreground">{GENDER_LABEL[m.gender]}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Chưa có ai.</p>
            )}
          </Card>

          <Card>
            <SectionTitle icon={ReceiptText}>Tiền của buổi này</SectionTitle>

            <SubTitle
              aside={
                // A cancelled session takes no expenses
                canWrite && ctx.month.status === "open" && s.status !== "cancelled" ? (
                  <AddExpenseDialog slug={slug} ym={ym} members={members.filter((m) => m.active)} session={{ id: sessionId, playDate: s.playDate }} />
                ) : null
              }
            >
              Chi phí của buổi (ai đã ứng)
            </SubTitle>
            <ul className="mb-7 grid grid-cols-1 divide-y divide-dashed divide-input">
              <CostLine kind="san" title="Tiền sân" payer={host ? host.name : "chưa có host"} amount={s.courtFee} />
              {sessionExpenses.map((e) => (
                <CostLine
                  key={e.id}
                  kind={e.category}
                  href={`/g/${slug}/m/${ym}/expenses/${e.id}`}
                  title={e.title}
                  payer={nameOf(e.payerMemberId) || "chưa rõ"}
                  amount={e.amount}
                />
              ))}
            </ul>

            <SubTitle>Mỗi người</SubTitle>
            {day && day.attendeeCount ? (
              <div tabIndex={0} role="region" aria-label="Tiền của từng người" className="overflow-auto overscroll-x-contain rounded-xl border focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:max-h-[calc(100dvh-4rem)]">
                <table className="w-full text-sm sm:min-w-[420px]">
                  <thead className="text-left text-xs text-muted-foreground [&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:border-b [&_th]:bg-tile [&_th]:font-semibold">
                    <tr>
                      <th className="px-2.5 py-2.5 sm:px-4">Người</th>
                      <th className="px-1.5 py-2.5 text-right sm:px-3">Phải đóng</th>
                      <th className="px-1.5 py-2.5 text-right sm:px-3">Đã ứng</th>
                      <th className="px-2.5 py-2.5 text-right sm:px-4">Chênh lệch</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {spendRows.map((r) => (
                      <tr key={r.id} className="transition-colors hover:bg-brand-soft/50">
                        <td className="px-2.5 py-3 font-semibold sm:px-4">
                          <span className="flex min-w-20 flex-wrap items-center gap-x-2 gap-y-1 wrap-anywhere">
                            {nameOf(r.id)}
                            {r.id === s.hostMemberId ? <Badge tone="brand">Host</Badge> : null}
                          </span>
                        </td>
                        <td className="px-1.5 py-3 text-right whitespace-nowrap sm:px-3">{r.owed ? formatVND(r.owed) : "—"}</td>
                        <td className="px-1.5 py-3 text-right whitespace-nowrap sm:px-3">{r.spent ? formatVND(r.spent) : "—"}</td>
                        <td className="px-2.5 py-3 text-right font-semibold sm:px-4"><MoneyAmount amount={r.diff} signed /></td>
                      </tr>
                    ))}
                    <tr className="bg-brand-soft font-bold">
                      <td className="px-2.5 py-3 sm:px-4">Cả buổi</td>
                      <td className="px-1.5 py-3 text-right whitespace-nowrap sm:px-3">{formatVND(totalOwed)}</td>
                      <td className="px-1.5 py-3 text-right whitespace-nowrap sm:px-3">{formatVND(totalSpent)}</td>
                      <td className="px-2.5 py-3 sm:px-4" />
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Chưa có ai điểm danh nên chưa tính tiền từng người.</p>
            )}
          </Card>

          {transfers.length ? (
            <Card id="chuyen-tien" className="scroll-mt-20 lg:scroll-mt-6">
              <SectionTitle icon={ArrowLeftRight}>Chuyển tiền</SectionTitle>
              {host ? (
                <TransferList ym={ym} hostName={host.name} transfers={transfers} canMark={canWrite} action={markTransfer.bind(null, slug, sessionId)} />
              ) : (
                <p className="text-sm text-muted-foreground">Buổi chưa có host nên chưa biết chuyển tiền cho ai.</p>
              )}
            </Card>
          ) : null}
        </div>

        <div className="grid min-w-0 grid-cols-1 content-start gap-6">
          <Card>
            <SectionTitle icon={Info}>Thông tin buổi</SectionTitle>
            <InfoTable>
              <InfoRow label="Trạng thái">{STATUS_LABEL[s.status]}</InfoRow>
              <InfoRow label="Host">{host?.name ?? "Chưa có host"}</InfoRow>
              <InfoRow label="Giá sân">{formatVND(s.courtFee)}</InfoRow>
              <InfoRow label="Có mặt">{s.attendeeIds.length} người</InfoRow>
              <InfoRow label="Cách chia">
                <span className="font-normal">{splitText}</span>
              </InfoRow>
            </InfoTable>
          </Card>

          <Card>
            <SectionTitle icon={QrCode}>Host buổi</SectionTitle>
            <p className="font-bold">{host?.name ?? "Chưa có host"}</p>
            {host && (hostQr?.hasImage || (host.bankCode && host.bankAccount)) ? (
              <p className="mt-1 text-sm text-muted-foreground">Mọi người chuyển phí buổi cho host theo QR dưới đây.</p>
            ) : null}
            {host && hostQr?.hasImage ? (
              <div className="mt-4">
                <QrTile slug={slug} memberId={host.id} kind="host" title="QR nhận phí của host" version={hostQr.version} hasImage={hostQr.hasImage} bank={host.bankCode && host.bankAccount ? { code: host.bankCode, account: host.bankAccount, holder: host.bankHolder } : null} />
              </div>
            ) : host && host.bankCode && host.bankAccount ? (
              <div className="mt-4">
                <QrTile slug={slug} memberId={host.id} kind="host" title="Tài khoản nhận phí của host" version={0} hasImage={false} bank={{ code: host.bankCode, account: host.bankAccount, holder: host.bankHolder }} />
              </div>
            ) : (
              host ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Host chưa có QR hoặc tài khoản. Vào{" "}
                  <Link href={`/g/${slug}/members`} className="rounded-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                    Thành viên
                  </Link>{" "}
                  → Sửa để thêm STK.
                </p>
              ) : null
            )}
          </Card>

          {canSeePayerQr && payerIds.length ? (
            <Card>
              <SectionTitle icon={Undo2}>Hoàn tiền cho người đã ứng</SectionTitle>
              <div className="grid grid-cols-1 gap-3">
                {payerIds.map((id) => {
                  const m = ctx.memberById.get(id);
                  const row = scope.qr.find((q) => q.memberId === id && q.kind === "payer");
                  if (!m) return null;
                  const bank = m.bankCode && m.bankAccount ? { code: m.bankCode, account: m.bankAccount, holder: m.bankHolder } : null;
                  return row?.hasImage || bank ? (
                    <QrTile key={id} slug={slug} memberId={id} kind="payer" title={`Hoàn trả: ${m.name}`} version={row?.version ?? 0} hasImage={!!row?.hasImage} bank={bank} />
                  ) : (
                    <p key={id} className="text-sm text-muted-foreground">{m.name}: chưa có QR hoặc tài khoản. Vào Thành viên để thêm.</p>
                  );
                })}
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** One cost of the session: what kind, what for and who paid, how much. With `href` its name opens the expense. */
function CostLine({ kind, title, payer, amount, href }: { kind: string; title: string; payer: string; amount: number; href?: string }) {
  return (
    <li className="relative flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <KindTag kind={kind}>{CATEGORY_LABEL[kind] ?? CATEGORY_LABEL.khac}</KindTag>
      <div className="min-w-0 flex-1">
        {href ? (
          <Link href={href} className="group outline-none after:absolute after:-inset-x-2 after:inset-y-0 after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring">
            <span className="font-semibold wrap-anywhere underline decoration-foreground/25 underline-offset-4 transition-colors group-hover:text-primary group-hover:decoration-primary">{title}</span>
          </Link>
        ) : (
          <p className="font-semibold wrap-anywhere">{title}</p>
        )}
        <p className="text-sm text-muted-foreground wrap-anywhere">đã ứng: {payer}</p>
      </div>
      <p className="font-bold whitespace-nowrap tabular">{formatVND(amount)}</p>
    </li>
  );
}
