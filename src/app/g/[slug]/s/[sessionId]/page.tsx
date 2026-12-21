import Link from "next/link";
import { notFound } from "next/navigation";

import { Card, SectionTitle } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { ConfirmSubmitButton } from "@/components/form-parts";
import { QrTile } from "@/components/fc/qr-tile";
import { MonthNav } from "@/components/fc/month-nav";
import { MoneyAmount } from "@/components/money-amount";
import { FormSelect } from "@/components/form-select";
import { canManageSession, canSeeQrInGroup, isHostOfSession } from "@/server/access";
import { confirmFee, reportFee, saveAttendance, updateSession, deleteSession } from "@/server/actions/money";
import { findMonthById, findSession, loadGroupQrScope } from "@/server/data";
import { loadMonthPage } from "@/server/month-page";
import { CATEGORY_LABEL, STATUS_LABEL, GENDER_LABEL, weekdayDate } from "@/lib/fc-format";
import { formatVND } from "@/lib/money";
import { ymLabel } from "@/lib/form";

export const metadata = { title: "Chi tiết buổi" };

export default async function SessionDetail({ params }: { params: Promise<{ slug: string; sessionId: string }> }) {
  const { slug, sessionId } = await params;
  const session = await findSessionInGroupPage(slug, sessionId);
  if (!session) notFound();
  const { ctx, viewer, members } = session;
  // The session must belong to this group's month (a session id from another group is a 404)
  if (!ctx.sessions.some((x) => x.id === sessionId)) notFound();
  const ym = ymLabel(ctx.month.year, ctx.month.month);
  const s = ctx.sessions.find((x) => x.id === sessionId)!;
  const day = ctx.ledger.days.find((d) => d.sessionId === sessionId);
  const managed = canManageSession(viewer, s, ctx.month.status);
  const isHost = isHostOfSession(viewer, s);
  const isOpen = ctx.month.status === "open";
  const nameOf = (id: string | null) => (id ? (ctx.memberById.get(id)?.name ?? "") : "");
  const sessionExpenses = ctx.expenses.filter((e) => e.sessionId === sessionId);
  const monthShares = ctx.expenses.filter((e) => e.sessionId === null);
  const payments = ctx.payments.filter((p) => p.sessionId === sessionId);
  const scope = await loadGroupQrScope(ctx.group.id);
  const memberOptions = members.filter((m) => m.active).map((m) => ({ value: m.id, label: m.name }));
  const lineOf = (id: string) => day?.members.find((l) => l.memberId === id);
  const myLine = viewer.memberId ? lineOf(viewer.memberId) : undefined;
  const attended = s.attendeeIds.map((id) => ctx.memberById.get(id)).filter(Boolean) as typeof members;
  const hostQr = s.hostMemberId && canSeeQrInGroup(viewer, { memberId: s.hostMemberId, kind: "host" }, scope)
    ? ctx.memberById.get(s.hostMemberId) : undefined;
  const payerQrs = Array.from(new Set(sessionExpenses.map((e) => e.payerMemberId).filter((x): x is string => !!x)))
    .filter((id) => canSeeQrInGroup(viewer, { memberId: id, kind: "payer" }, scope));
  const hostQrRow = hostQr ? scope.qr.find((q) => q.memberId === hostQr.id && q.kind === "host") : undefined;
  const payerQrRows = payerQrs.map((id) => ({ id, row: scope.qr.find((q) => q.memberId === id && q.kind === "payer") }));

  return (
    <div className="grid gap-6">
      <div className="grid gap-1">
        <p className="text-sm text-muted-foreground">{ctx.group.name} · {ctx.month.month}/{ctx.month.year}</p>
        <h1 className="font-heading text-3xl font-bold">
          {weekdayDate(s.playDate)}
          {s.courtName ? <span className="text-muted-foreground"> · {s.courtName}</span> : null}
        </h1>
        <p className="text-sm text-muted-foreground">
          {STATUS_LABEL[s.status]} · host: {nameOf(s.hostMemberId) || "chưa có"} · sân {formatVND(s.courtFee)}
        </p>
      </div>
      <MonthNav slug={slug} ym={ym} active="/sessions" />

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid gap-4">
          <Card>
            <SectionTitle>Ai có mặt</SectionTitle>
            {managed ? (
              <FcForm action={saveAttendance.bind(null, slug, sessionId)} submitLabel="Lưu điểm danh" pendingLabel="Đang lưu…">
                <input type="hidden" name="ym" value={ym} />
                <ul className="grid gap-2 sm:grid-cols-2">
                  {members.filter((m) => m.active).map((m) => (
                    <li key={m.id}>
                      <label className="flex cursor-pointer items-center gap-3 rounded-xl border bg-background px-3 py-3">
                        <input type="checkbox" name={`m_${m.id}`} value="1" defaultChecked={s.attendeeIds.includes(m.id)} className="size-5 accent-primary" />
                        <span className="font-semibold">{m.name}</span>
                        <span className="ml-auto text-xs text-muted-foreground">{GENDER_LABEL[m.gender]}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </FcForm>
            ) : (
              <p className="text-sm">
                {attended.length ? attended.map((m) => m.name).join(", ") : "Chưa có ai."}
                {!isOpen ? " (tháng đã khoá)" : isHost ? "" : " Chỉ host của buổi mới sửa được điểm danh."}
              </p>
            )}
            <p className="mt-3 text-sm text-muted-foreground">
              {day ? `${day.males} nam · ${day.females} nữ · ${day.attendeeCount} người` : "Chưa có người."}
            </p>
          </Card>

          <Card>
            <SectionTitle>Tiền của buổi này</SectionTitle>
            {day && day.attendeeCount ? (
              <>
                <ul className="grid gap-1 text-sm">
                  <li className="flex justify-between"><span>Tiền sân (host ứng)</span><span>{formatVND(day.courtFee)}</span></li>
                  <li className="flex justify-between"><span>Phần khoản cả tháng</span><span>{formatVND(day.monthShare)}</span></li>
                  <li className="flex justify-between"><span>Khoản gắn buổi</span><span>{formatVND(day.sessionExpense)}</span></li>
                  <li className="flex justify-between font-semibold"><span>Tổng chi ngày</span><span>{formatVND(day.dayCost)}</span></li>
                  <li className="flex justify-between"><span>Thu phí cố định</span><span>{formatVND(day.feeIncome)}</span></li>
                  <li className="flex justify-between"><span>Chi/người (chia thực tế)</span><span>{formatVND(Math.round(day.dayCost / day.attendeeCount))}</span></li>
                  <li className="flex justify-between"><span>Thu − Chi (phí cố định)</span><MoneyAmount amount={day.feeIncome - day.dayCost} signed /></li>
                </ul>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[520px] text-sm">
                    <thead className="text-left text-muted-foreground">
                      <tr>
                        <th className="py-2 font-semibold">Người</th>
                        <th className="py-2 text-right font-semibold">Phải chịu</th>
                        <th className="py-2 text-right font-semibold">Đã đóng</th>
                        <th className="py-2 text-right font-semibold">Đã ứng</th>
                        <th className="py-2 text-right font-semibold">Số dư ngày</th>
                        <th className="py-2 font-semibold">Phí</th>
                      </tr>
                    </thead>
                    <tbody>
                      {day.members.map((l) => {
                        const pay = payments.find((p) => p.memberId === l.memberId);
                        const isAttendee = s.attendeeIds.includes(l.memberId);
                        return (
                          <tr key={l.memberId} className="border-t">
                            <td className="py-2 font-semibold">{nameOf(l.memberId)}{l.memberId === s.hostMemberId ? " (host)" : ""}</td>
                            <td className="py-2 text-right">{l.owed ? formatVND(l.owed) : "—"}</td>
                            <td className="py-2 text-right">{l.contributed ? formatVND(l.contributed) : "—"}</td>
                            <td className="py-2 text-right">{l.advanced ? formatVND(l.advanced) : "—"}</td>
                            <td className="py-2 text-right"><MoneyAmount amount={l.balance} signed /></td>
                            <td className="py-2">
                              {!isAttendee ? null : pay?.status === "confirmed" ? (
                                <span className="text-positive">Đã nhận</span>
                              ) : pay?.status === "reported" ? (
                                <span className="text-warning">Chờ host xác nhận</span>
                              ) : (
                                <span className="text-muted-foreground">Chưa đóng</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">Quỹ của host ngày này: {formatVND(day.fundBalance)} (giữ phần còn lại để tất toán cuối tháng).</p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Chưa có người chơi, nên buổi chưa tính tiền.</p>
            )}
          </Card>

          {isHost && isOpen && attended.length ? (
            <Card>
              <SectionTitle>Xác nhận phí đã nhận</SectionTitle>
              <ul className="grid gap-3">
                {attended.map((m) => {
                  const pay = payments.find((p) => p.memberId === m.id);
                  const owed = lineOf(m.id)?.owed ?? 0;
                  return (
                    <li key={m.id} className="rounded-xl border bg-background p-3">
                      <FcForm action={confirmFee.bind(null, slug, sessionId)} submitLabel="Xác nhận" className="sm:grid-cols-[1fr_auto]">
                        <input type="hidden" name="ym" value={ym} />
                        <input type="hidden" name="memberId" value={m.id} />
                        <div className="grid gap-1">
                          <span className="font-semibold">{m.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {pay?.status === "reported" ? "Báo đã đóng, chờ xác nhận" : pay?.status === "confirmed" ? "Đã xác nhận" : "Chưa đóng"} · phải đóng {formatVND(Math.round(owed))}
                          </span>
                        </div>
                        <TextField name="amount" label="Số tiền nhận" defaultValue={String(pay?.amount ?? Math.round(owed))} hint="Nhập 0 để bỏ khoản này." />
                      </FcForm>
                    </li>
                  );
                })}
              </ul>
            </Card>
          ) : null}

          {viewer.memberId && attended.some((m) => m.id === viewer.memberId) && isOpen && s.status !== "cancelled" ? (
            <Card>
              <SectionTitle>Báo đã đóng phí</SectionTitle>
              <FcForm action={reportFee.bind(null, slug, sessionId)} submitLabel="Báo đã chuyển">
                <input type="hidden" name="ym" value={ym} />
                <TextField name="amount" label="Số tiền đã chuyển" defaultValue={String(Math.round(myLine?.owed ?? 0))} />
              </FcForm>
            </Card>
          ) : null}
        </div>

        <div className="grid gap-4 content-start">
          <Card>
            <SectionTitle>Host buổi</SectionTitle>
            <p className="text-sm">{nameOf(s.hostMemberId) || "Chưa có host"}</p>
            {hostQr && hostQrRow ? (
              <div className="mt-3">
                <QrTile slug={slug} memberId={hostQr.id} kind="host" title="QR nhận phí của host" version={hostQrRow.version} hasImage={hostQrRow.hasImage} bank={hostQr.bankCode && hostQr.bankAccount ? { code: hostQr.bankCode, account: hostQr.bankAccount, holder: hostQr.bankHolder } : null} amount={myLine?.owed ? Math.round(myLine.owed) : undefined} description={`${ctx.group.name} ${s.playDate}`} />
              </div>
            ) : null}
          </Card>

          {payerQrRows.some((p) => p.row) ? (
            <Card>
              <SectionTitle>QR hoàn trả (chỉ host thấy)</SectionTitle>
              <div className="grid gap-3">
                {payerQrRows.map(({ id, row }) =>
                  row ? (
                    <QrTile key={id} slug={slug} memberId={id} kind="payer" title={`Hoàn trả: ${nameOf(id)}`} version={row.version} hasImage={row.hasImage} bank={ctx.memberById.get(id)?.bankCode && ctx.memberById.get(id)?.bankAccount ? { code: ctx.memberById.get(id)!.bankCode!, account: ctx.memberById.get(id)!.bankAccount!, holder: ctx.memberById.get(id)!.bankHolder ?? null } : null} />
                  ) : null,
                )}
              </div>
            </Card>
          ) : null}

          <Card>
            <SectionTitle aside={isOpen ? <Link href={`/g/${slug}/m/${ym}/expenses/new?session=${sessionId}`} className="text-sm font-semibold text-primary">+ Thêm chi</Link> : null}>
              Khoản chi gắn buổi
            </SectionTitle>
            {sessionExpenses.length === 0 ? (
              <p className="text-sm text-muted-foreground">Chưa có khoản chi nào gắn với buổi này.</p>
            ) : (
              <ul className="grid gap-2 text-sm">
                {sessionExpenses.map((e) => (
                  <li key={e.id} className="flex items-center justify-between gap-2 rounded-xl border bg-background px-3 py-2">
                    <Link href={`/g/${slug}/m/${ym}/expenses/${e.id}`} className="min-w-0">
                      <span className="font-semibold">{e.title}</span>{" "}
                      <span className="text-muted-foreground">· {CATEGORY_LABEL[e.category]} · {nameOf(e.payerMemberId) || "chưa rõ người chi"}</span>
                    </Link>
                    <span className="shrink-0 font-semibold">{formatVND(e.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
            {monthShares.length ? (
              <p className="mt-3 text-xs text-muted-foreground">
                Có {monthShares.length} khoản cả tháng, phần của buổi này {formatVND(day?.monthShare ?? 0)} (xem tab Chi phí).
              </p>
            ) : null}
          </Card>

          {managed ? (
            <Card>
              <SectionTitle>Sửa buổi</SectionTitle>
              <FcForm action={updateSession.bind(null, slug, sessionId)} submitLabel="Lưu buổi">
                <input type="hidden" name="ym" value={ym} />
                <TextField name="courtFee" label="Giá sân" defaultValue={String(s.courtFee)} />
                <TextField name="courtName" label="Sân" defaultValue={s.courtName ?? ""} />
                <TextField name="timeLabel" label="Giờ (tuỳ chọn)" defaultValue={s.timeLabel ?? ""} />
                <div className="grid gap-1.5">
                  <span className="text-sm font-semibold">Host</span>
                  <FormSelect id="hostMemberId" name="hostMemberId" options={memberOptions} defaultValue={s.hostMemberId ?? ""} placeholder="Chưa có host" />
                </div>
                <div className="grid gap-1.5">
                  <span className="text-sm font-semibold">Trạng thái</span>
                  <FormSelect id="status" name="status" options={[{ value: "planned", label: "Dự kiến" }, { value: "played", label: "Đã đá" }, { value: "cancelled", label: "Đã huỷ" }]} defaultValue={s.status} />
                </div>
                <TextField name="note" label="Ghi chú" defaultValue={s.note ?? ""} />
              </FcForm>
              <div className="mt-4 border-t pt-4">
                <FcForm action={deleteSession.bind(null, slug, sessionId)} noSubmit>
                  <input type="hidden" name="ym" value={ym} />
                  <div>
                    <ConfirmSubmitButton>Xoá buổi</ConfirmSubmitButton>
                  </div>
                </FcForm>
              </div>
            </Card>
          ) : null}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Nhật ký tháng: <Link className="underline" href={`/g/${slug}/log`}>xem tại đây</Link>.</p>
    </div>
  );
}

// Loads the month page data for the session's own month (the URL only carries the session id).
async function findSessionInGroupPage(slug: string, sessionId: string) {
  const row = await findSession(sessionId);
  if (!row) return null;
  const month = await findMonthById(row.monthId);
  if (!month) return null;
  return loadMonthPage(slug, ymLabel(month.year, month.month));
}
