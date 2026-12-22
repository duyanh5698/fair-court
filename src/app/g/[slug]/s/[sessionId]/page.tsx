import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";

import { Card, SectionTitle } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { HostNotice } from "@/components/fc/host-notice";
import { AddExpenseDialog } from "@/features/fc/add-expense-dialog";
import { QrTile } from "@/components/fc/qr-tile";
import { ConfirmSubmitButton } from "@/components/form-parts";
import { FormSelect } from "@/components/form-select";
import { Button } from "@/components/ui/button";
import { SplitFields } from "@/components/fc/split-fields";
import { MoneyAmount } from "@/components/money-amount";
import { GENDER_LABEL, CATEGORY_LABEL, STATUS_LABEL, weekdayDate } from "@/lib/fc-format";
import { formatVND } from "@/lib/money";
import { canWriteMonth } from "@/lib/rules";
import { ymLabel } from "@/lib/form";
import { deleteSession, saveAttendance, updateSession } from "@/server/actions/money";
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
  const splitText = s.splitMode === "gender"
    ? `nam ${formatVND(s.maleFee)} · nữ ${formatVND(s.femaleFee)}`
    : s.splitMode === "total"
      ? "chia đều tổng chi của buổi"
      : `chia đều ${formatVND(s.maleFee)} mỗi người`;
  const day = ctx.ledger.days.find((d) => d.sessionId === sessionId);
  const canWrite = canWriteMonth(viewer, ctx.month.status);
  const nameOf = (id: string | null) => (id ? (ctx.memberById.get(id)?.name ?? "") : "");
  const sessionExpenses = ctx.expenses.filter((e) => e.sessionId === sessionId);
  // Who paid what for THIS session: the court (paid by the host) and the expenses attached to it
  const spent = new Map<string, number>();
  if (s.hostMemberId) spent.set(s.hostMemberId, s.courtFee);
  for (const e of sessionExpenses) if (e.payerMemberId) spent.set(e.payerMemberId, (spent.get(e.payerMemberId) ?? 0) + e.amount);
  const attendeeIds = new Set(s.attendeeIds);
  const spendRows = [...new Set([...attendeeIds, ...spent.keys()])]
    .map((id) => {
      const owed = day?.members.find((l) => l.memberId === id)?.owed ?? 0;
      const amountSpent = spent.get(id) ?? 0;
      return { id, owed, spent: amountSpent, diff: amountSpent - owed };
    })
    // Host first, then everyone else by name
    .sort((a, b) => Number(b.id === s.hostMemberId) - Number(a.id === s.hostMemberId) || nameOf(a.id).localeCompare(nameOf(b.id), "vi"));
  const totalOwed = spendRows.reduce((sum, r) => sum + r.owed, 0);
  const totalSpent = spendRows.reduce((sum, r) => sum + r.spent, 0);
  const scope = await loadGroupQrScope(ctx.group.id);
  const memberOptions = members.filter((m) => m.active).map((m) => ({ value: m.id, label: m.name }));
  const attended = s.attendeeIds.map((id) => ctx.memberById.get(id)).filter(Boolean) as typeof members;
  const hostQr = s.hostMemberId ? scope.qr.find((q) => q.memberId === s.hostMemberId && q.kind === "host") : undefined;
  const host = s.hostMemberId ? ctx.memberById.get(s.hostMemberId) : undefined;
  const payerIds = Array.from(new Set(sessionExpenses.map((e) => e.payerMemberId).filter((x): x is string => !!x)));
  const canSeePayerQr = viewerCanSeeQr(viewer, "payer");

  return (
    <div className="grid gap-8">
      <header className="space-y-1">
        <p className="text-sm text-muted-foreground">{ctx.group.name} · tháng {ctx.month.month}/{ctx.month.year}</p>
        <h1 className="font-heading text-3xl font-bold">
          {weekdayDate(s.playDate)}
          {s.courtName ? <span className="text-muted-foreground"> · {s.courtName}</span> : null}
        </h1>
        <p className="text-sm text-muted-foreground">
          {STATUS_LABEL[s.status]} · host: {host?.name ?? "chưa có"} · giá sân {formatVND(s.courtFee)} · {splitText}
        </p>
      </header>
      <Link
        href={`/g/${slug}/m/${ym}/sessions`}
        className="inline-flex w-fit items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-panel"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Danh sách buổi tháng {ctx.month.month}/{ctx.month.year}
      </Link>

      {!canWrite ? <HostNotice slug={slug} what="Điểm danh, ghi chi và xác nhận phí" closed={ctx.month.status !== "open"} /> : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid min-w-0 grid-cols-1 content-start gap-6">
          <Card>
            <SectionTitle>Ai có mặt</SectionTitle>
            {canWrite ? (
              <FcForm action={saveAttendance.bind(null, slug, sessionId)} submitLabel="Lưu điểm danh" pendingLabel="Đang lưu…">
                <input type="hidden" name="ym" value={ym} />
                <ul className="grid gap-2 sm:grid-cols-2">
                  {/* Members who left the group stay listed on sessions they played, so saving keeps them */}
                  {members.filter((m) => m.active || s.attendeeIds.includes(m.id)).map((m) => (
                    <li key={m.id}>
                      <label className="flex cursor-pointer items-center gap-3 rounded-[14px] border bg-background px-3 py-3">
                        <input type="checkbox" name={`m_${m.id}`} value="1" defaultChecked={s.attendeeIds.includes(m.id)} className="size-5 accent-primary" />
                        <span className="font-semibold">{m.name}</span>
                        <span className="ml-auto text-xs text-muted-foreground">{GENDER_LABEL[m.gender]}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </FcForm>
            ) : attended.length ? (
              <ul className="flex flex-wrap gap-2">
                {attended.map((m) => (
                  <li key={m.id} className="rounded-full border bg-background px-3 py-1 text-sm font-semibold">
                    {m.name} <span className="text-xs text-muted-foreground">{GENDER_LABEL[m.gender]}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Chưa có ai.</p>
            )}
            <p className="mt-4 text-sm text-muted-foreground">{day && day.attendeeCount ? `${day.males} nam · ${day.females} nữ · ${day.attendeeCount} người` : "Buổi chưa có người."}</p>
          </Card>

          <Card>
            <SectionTitle>Tiền của buổi này</SectionTitle>
            <p className="mb-4 text-sm">
              <span className="font-semibold">Cách chia: </span>
              {s.splitMode === "gender"
                ? `nam ${formatVND(s.maleFee)} · nữ ${formatVND(s.femaleFee)}`
                : s.splitMode === "total"
                  ? "chia đều tổng chi của buổi (tiền sân + các khoản chi của buổi), chia cho người có mặt"
                  : `chia đều, mỗi người ${formatVND(s.maleFee)}`}
            </p>

            <div className="mb-2 flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-muted-foreground">Chi phí của buổi (ai đã ứng)</h3>
              {canWrite && ctx.month.status === "open" ? (
                <AddExpenseDialog slug={slug} ym={ym} members={members.filter((m) => m.active)} sessions={ctx.sessions} sessionId={sessionId} purchasedOn={s.playDate} />
              ) : null}
            </div>
            <ul className="mb-5 grid gap-2 text-sm">
              <li className="flex items-center justify-between gap-3 rounded-[14px] border bg-background px-4 py-3">
                <span>
                  <span className="font-semibold">Tiền sân</span>
                  <span className="block text-xs text-muted-foreground">đã ứng: {host ? host.name : "chưa có host"}</span>
                </span>
                <span className="shrink-0 font-semibold">{formatVND(s.courtFee)}</span>
              </li>
              {sessionExpenses.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-3 rounded-[14px] border bg-background px-4 py-3">
                  <Link href={`/g/${slug}/m/${ym}/expenses/${e.id}`} className="min-w-0">
                    <span className="font-semibold">{e.title}</span>
                    <span className="block text-xs text-muted-foreground">{CATEGORY_LABEL[e.category]} · đã ứng: {nameOf(e.payerMemberId) || "chưa rõ"}</span>
                  </Link>
                  <span className="shrink-0 font-semibold">{formatVND(e.amount)}</span>
                </li>
              ))}
            </ul>

            <h3 className="mb-2 text-sm font-semibold text-muted-foreground">Mỗi người</h3>
            {day && day.attendeeCount ? (
              <>
                <div className="overflow-x-auto rounded-[14px] border">
                  <table className="w-full min-w-[420px] text-sm">
                    <thead className="bg-background text-left text-muted-foreground">
                      <tr>
                        <th className="px-4 py-2 font-semibold">Người</th>
                        <th className="px-3 py-2 text-right font-semibold">Phải đóng</th>
                        <th className="px-3 py-2 text-right font-semibold">Đã ứng</th>
                        <th className="px-4 py-2 text-right font-semibold">Chênh lệch</th>
                      </tr>
                    </thead>
                    <tbody>
                      {spendRows.map((r) => (
                        <tr key={r.id} className="border-t">
                          <td className="px-4 py-3 font-semibold">{nameOf(r.id)}{r.id === s.hostMemberId ? " (host)" : ""}</td>
                          <td className="px-3 py-3 text-right">{r.owed ? formatVND(r.owed) : "—"}</td>
                          <td className="px-3 py-3 text-right">{r.spent ? formatVND(r.spent) : "—"}</td>
                          <td className="px-4 py-3 text-right"><MoneyAmount amount={r.diff} signed /></td>
                        </tr>
                      ))}
                      <tr className="border-t bg-brand-soft font-semibold">
                        <td className="px-4 py-3">Cả buổi</td>
                        <td className="px-3 py-3 text-right">{formatVND(totalOwed)}</td>
                        <td className="px-3 py-3 text-right">{formatVND(totalSpent)}</td>
                        <td className="px-4 py-3" />
                      </tr>
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Chưa có ai điểm danh nên chưa tính tiền từng người.</p>
            )}
          </Card>

        </div>

        <div className="grid min-w-0 grid-cols-1 content-start gap-6">
          <Card>
            <SectionTitle>Host buổi</SectionTitle>
            <p className="text-sm font-semibold">{host?.name ?? "Chưa có host"}</p>
            <p className="mt-1 text-xs text-muted-foreground">Mọi người chuyển phí buổi cho host theo QR dưới đây.</p>
            {host && hostQr?.hasImage ? (
              <div className="mt-4">
                <QrTile slug={slug} memberId={host.id} kind="host" title="QR nhận phí của host" version={hostQr.version} hasImage={hostQr.hasImage} bank={host.bankCode && host.bankAccount ? { code: host.bankCode, account: host.bankAccount, holder: host.bankHolder } : null} />
              </div>
            ) : host && host.bankCode && host.bankAccount ? (
              <div className="mt-4">
                <QrTile slug={slug} memberId={host.id} kind="host" title="Tài khoản nhận phí của host" version={0} hasImage={false} bank={{ code: host.bankCode, account: host.bankAccount, holder: host.bankHolder }} />
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">Host chưa có QR hoặc tài khoản.</p>
            )}
          </Card>


          {canSeePayerQr && payerIds.length ? (
            <Card>
              <SectionTitle>Hoàn tiền cho người đã ứng</SectionTitle>
              <div className="grid gap-3">
                {payerIds.map((id) => {
                  const m = ctx.memberById.get(id);
                  const row = scope.qr.find((q) => q.memberId === id && q.kind === "payer");
                  if (!m) return null;
                  return row?.hasImage ? (
                    <QrTile key={id} slug={slug} memberId={id} kind="payer" title={`Hoàn trả: ${m.name}`} version={row.version} hasImage={row.hasImage} bank={m.bankCode && m.bankAccount ? { code: m.bankCode, account: m.bankAccount, holder: m.bankHolder } : null} />
                  ) : (
                    <p key={id} className="text-sm text-muted-foreground">{m.name}: chưa có QR. Vào Thành viên để thêm.</p>
                  );
                })}
              </div>
            </Card>
          ) : null}

          {canWrite ? (
            <Card>
              <SectionTitle>Sửa buổi</SectionTitle>
              <FcForm id="session-edit" action={updateSession.bind(null, slug, sessionId)} noSubmit>
                <input type="hidden" name="ym" value={ym} />
                <TextField name="courtFee" label="Giá sân" defaultValue={String(s.courtFee)} />
                <TextField name="courtName" label="Tên sân" defaultValue={s.courtName ?? ""} />
                <SplitFields defaultMode={s.splitMode as "equal" | "gender" | "total"} defaultPrice={s.maleFee} defaultMale={s.maleFee} defaultFemale={s.femaleFee} />
                <div className="grid gap-1.5">
                  <span className="text-sm font-semibold">Host</span>
                  <FormSelect id="hostMemberId" name="hostMemberId" options={memberOptions} defaultValue={s.hostMemberId ?? ""} placeholder="Chưa có host" />
                </div>
                <div className="grid gap-1.5">
                  <span className="text-sm font-semibold">Trạng thái</span>
                  <FormSelect id="status" name="status" options={[{ value: "planned", label: STATUS_LABEL.planned }, { value: "played", label: STATUS_LABEL.played }, { value: "cancelled", label: STATUS_LABEL.cancelled }]} defaultValue={s.status} />
                </div>
              </FcForm>
              <div className="mt-4 flex flex-wrap items-center gap-3 border-t pt-4">
                <Button type="submit" form="session-edit">Lưu buổi</Button>
                <FcForm action={deleteSession.bind(null, slug, sessionId)} noSubmit>
                  <input type="hidden" name="ym" value={ym} />
                  <div><ConfirmSubmitButton>Xoá buổi</ConfirmSubmitButton></div>
                </FcForm>
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
