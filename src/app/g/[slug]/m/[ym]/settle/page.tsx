import { Card, SectionTitle } from "@/components/fc/card";
import { FcForm } from "@/components/fc/form";
import { MonthNav } from "@/components/fc/month-nav";
import { QrTile } from "@/components/fc/qr-tile";
import { MoneyAmount } from "@/components/money-amount";
import { SubmitButton } from "@/components/form-parts";
import { canSeeQrInGroup, isMonthHost } from "@/server/access";
import { loadGroupQrScope } from "@/server/data";
import { loadMonthPage } from "@/server/month-page";
import { lockMonthAsHost, saveSettlement, setTransferStatus } from "@/server/actions/money";
import { formatVND } from "@/lib/money";

export const metadata = { title: "Tất toán" };

export default async function SettlePage({ params }: { params: Promise<{ slug: string; ym: string }> }) {
  const { slug, ym } = await params;
  const { ctx, viewer } = await loadMonthPage(slug, ym);
  const { members, transfers } = ctx.ledger;
  const nameOf = (id: string) => ctx.memberById.get(id)?.name ?? "";
  const hostView = isMonthHost(viewer, ctx);
  const isOpen = ctx.month.status === "open";
  const scope = await loadGroupQrScope(ctx.group.id);
  const savedTransfers = ctx.transfers;

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm text-muted-foreground">{ctx.group.name}</p>
        <h1 className="font-heading text-3xl font-bold">Tất toán tháng</h1>
        <p className="text-sm text-muted-foreground">
          Số dư đã gộp cả tháng. Host tháng lập danh sách chuyển, người chuyển bấm “đã chuyển”, người nhận xác nhận.
        </p>
      </div>
      <MonthNav slug={slug} ym={ym} active="/settle" />

      <Card>
        <SectionTitle>Số dư từng người</SectionTitle>
        <ul className="grid gap-2 text-sm">
          {members
            .filter((m) => Math.abs(m.due) > 0 || m.owed || m.advanced || m.contributed)
            .map((m) => (
              <li key={m.memberId} className="flex items-center justify-between gap-3 rounded-xl border bg-background px-4 py-3">
                <span className="font-semibold">{nameOf(m.memberId) || "Quỹ"}</span>
                <span className="text-right text-muted-foreground">
                  phải chịu {formatVND(m.owed)} · đã đóng {formatVND(m.contributed)} · đã ứng {formatVND(m.advanced)}
                </span>
                <MoneyAmount amount={m.due} signed className="shrink-0 font-bold" />
              </li>
            ))}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">
          Dương: được nhận lại. Âm: cần chuyển thêm. Số đã làm tròn 1.000đ, phần lẻ do host gánh.
        </p>
      </Card>

      <Card tone="navy">
        <SectionTitle>Danh sách chuyển</SectionTitle>
        {transfers.length === 0 ? (
          <p className="text-white/80">Chưa có lượt chuyển nào cần làm.</p>
        ) : (
          <ul className="grid gap-3">
            {transfers.map((t, i) => {
              const saved = savedTransfers.find((x) => x.fromMemberId === t.fromId && x.toMemberId === t.toId && x.amount === t.amount);
              const receiverQr = ctx.memberById.get(t.toId);
              const qrHost = canSeeQrInGroup(viewer, { memberId: t.toId, kind: "host" }, scope);
              const qrPayer = canSeeQrInGroup(viewer, { memberId: t.toId, kind: "payer" }, scope);
              const qrRow = scope.qr.find((q) => q.memberId === t.toId && (qrPayer && q.kind === "payer" ? true : qrHost && q.kind === "host"));
              return (
                <li key={`${t.fromId}-${t.toId}-${i}`} className="rounded-2xl bg-white/10 p-4">
                  <p className="font-heading text-lg font-bold">
                    {nameOf(t.fromId)} → {nameOf(t.toId)}: {formatVND(t.amount)}
                  </p>
                  <p className="mt-1 text-sm text-white/80">
                    {saved ? `Trạng thái: ${saved.status === "pending" ? "chưa chuyển" : saved.status === "sent" ? "đã chuyển" : "đã nhận"}` : "Chưa lưu. Bấm lưu tất toán để ghi nhận."}
                  </p>
                  {qrRow && receiverQr ? (
                    <div className="mt-3 max-w-[220px]">
                      <QrTile
                        slug={slug}
                        memberId={receiverQr.id}
                        kind={qrRow.kind}
                        title={qrRow.kind === "payer" ? `QR hoàn trả ${receiverQr.name}` : `QR nhận phí ${receiverQr.name}`}
                        version={qrRow.version}
                        hasImage={qrRow.hasImage}
                        bank={receiverQr.bankCode && receiverQr.bankAccount ? { code: receiverQr.bankCode, account: receiverQr.bankAccount, holder: receiverQr.bankHolder } : null}
                        amount={t.amount}
                        description={`${ctx.month.month}/${ctx.month.year} ${nameOf(t.fromId)}`}
                      />
                    </div>
                  ) : null}
                  {saved ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {saved.status === "pending" && (viewer.memberId === t.fromId || viewer.admin) ? (
                        <FcForm action={setTransferStatus.bind(null, slug, ym, saved.id, "sent")} noSubmit>
                          <SubmitButton variant="secondary" size="sm">Đánh dấu đã chuyển</SubmitButton>
                        </FcForm>
                      ) : null}
                      {saved.status !== "confirmed" && (viewer.memberId === t.toId || hostView) ? (
                        <FcForm action={setTransferStatus.bind(null, slug, ym, saved.id, "confirmed")} noSubmit>
                          <SubmitButton variant="secondary" size="sm">Xác nhận đã nhận</SubmitButton>
                        </FcForm>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {hostView && isOpen ? (
        <Card>
          <SectionTitle>Việc của host tháng</SectionTitle>
          <div className="flex flex-wrap gap-3">
            <FcForm action={saveSettlement.bind(null, slug, ym)} noSubmit>
              <SubmitButton variant="outline">Lập / cập nhật danh sách chuyển</SubmitButton>
            </FcForm>
            <FcForm action={lockMonthAsHost.bind(null, slug, ym)} noSubmit>
              <SubmitButton>Chốt tháng</SubmitButton>
            </FcForm>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Chốt tháng khoá sửa buổi, điểm danh và chi phí. Admin mở khoá nếu cần.
          </p>
        </Card>
      ) : null}
      {!isOpen ? <p className="text-sm text-muted-foreground">Tháng đã chốt.</p> : null}
    </div>
  );
}
