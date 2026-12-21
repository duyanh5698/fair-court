import { Card, SectionTitle } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { FormSelect } from "@/components/form-select";
import { QrUploader } from "@/components/fc/qr-uploader";
import { BANKS } from "@/lib/banks";
import { GENDER_LABEL } from "@/lib/fc-format";
import { addMember, updateMember } from "@/server/actions/admin";
import { removeQr, saveBankAccount, uploadQr } from "@/server/actions/group";
import { requireGroupAccess } from "@/server/access";
import { loadGroupQrScope } from "@/server/data";
import { findGroupBySlug } from "@/server/data";
import { notFound } from "next/navigation";

export const metadata = { title: "Thành viên" };

export default async function MembersPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { group, members, viewer } = await requireGroupAccess(slug);
  if (!(await findGroupBySlug(slug))) notFound();
  const scope = await loadGroupQrScope(group.id);
  const me = viewer.memberId ? members.find((m) => m.id === viewer.memberId) : undefined;
  const iHost = !!me && scope.sessions.some((s) => s.hostMemberId === me.id) && viewer.hostPass;
  const iPaid = !!me && scope.expenses.some((e) => e.payerMemberId === me.id);
  const qrFor = (memberId: string, kind: "host" | "payer") => scope.qr.find((q) => q.memberId === memberId && q.kind === kind);
  const bankOptions = [{ value: "", label: "Chưa chọn" }, ...BANKS.map((b) => ({ value: b.code, label: `${b.shortName} (${b.code})` }))];

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm text-muted-foreground">{group.name}</p>
        <h1 className="font-heading text-3xl font-bold">Thành viên</h1>
      </div>

      {me ? (
        <Card>
          <SectionTitle>Của bạn: {me.name}</SectionTitle>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="grid gap-3">
              <p className="text-sm text-muted-foreground">
                Tài khoản ngân hàng để người khác chuyển cho bạn (VietQR, điền sẵn số tiền).
              </p>
              <FcForm action={saveBankAccount.bind(null, slug)} submitLabel="Lưu tài khoản">
                <input type="hidden" name="memberId" value={me.id} />
                <div className="grid gap-1.5">
                  <span className="text-sm font-semibold">Ngân hàng</span>
                  <FormSelect id="bankCode" name="bankCode" options={bankOptions} defaultValue={me.bankCode ?? ""} placeholder="Chọn ngân hàng" />
                </div>
                <TextField name="bankAccount" label="Số tài khoản" defaultValue={me.bankAccount ?? ""} inputMode="numeric" />
                <TextField name="bankHolder" label="Tên chủ tài khoản" defaultValue={me.bankHolder ?? ""} />
              </FcForm>
            </div>
            <div className="grid gap-3">
              {iHost ? (
                <QrUploader
                  title="QR nhận phí (khi làm host)"
                  memberId={me.id}
                  kind="host"
                  action={uploadQr.bind(null, slug)}
                  removeAction={removeQr.bind(null, slug, me.id, "host")}
                  hasImage={!!qrFor(me.id, "host")?.hasImage}
                />
              ) : null}
              {iPaid ? (
                <QrUploader
                  title="QR hoàn trả (khi bạn đã ứng tiền)"
                  memberId={me.id}
                  kind="payer"
                  action={uploadQr.bind(null, slug)}
                  removeAction={removeQr.bind(null, slug, me.id, "payer")}
                  hasImage={!!qrFor(me.id, "payer")?.hasImage}
                />
              ) : null}
              {!iHost && !iPaid ? (
                <p className="text-sm text-muted-foreground">
                  QR nhận phí dành cho host của buổi chơi. QR hoàn trả dành cho người đã ứng tiền. Hai loại này sẽ hiện khi bạn được giao làm host hoặc đã chi tiền.
                </p>
              ) : null}
            </div>
          </div>
        </Card>
      ) : null}

      <Card>
        <SectionTitle>Danh sách</SectionTitle>
        <ul className="grid gap-2">
          {members.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-background px-4 py-3">
              <div>
                <p className="font-semibold">
                  {m.name} {!m.active ? <span className="text-xs text-muted-foreground">(đã nghỉ)</span> : null}
                </p>
                <p className="text-xs text-muted-foreground">
                  {GENDER_LABEL[m.gender]}
                  {m.bankCode && m.bankAccount ? ` · có tài khoản ${m.bankCode}` : ""}
                  {qrFor(m.id, "host")?.hasImage ? " · có QR nhận phí" : ""}
                </p>
              </div>
              {viewer.admin ? (
                <FcForm action={updateMember} submitLabel="Lưu" className="sm:grid-cols-[1fr_auto_auto_auto] sm:items-end">
                  <input type="hidden" name="slug" value={slug} />
                  <input type="hidden" name="memberId" value={m.id} />
                  <TextField name="name" label="Tên" defaultValue={m.name} />
                  <div className="grid gap-1.5">
                    <span className="text-sm font-semibold">Giới tính</span>
                    <FormSelect id="gender" name="gender" defaultValue={m.gender} options={[{ value: "nam", label: "Nam" }, { value: "nu", label: "Nữ" }]} />
                  </div>
                  <div className="grid gap-1.5">
                    <span className="text-sm font-semibold">Đang chơi</span>
                    <FormSelect id="active" name="active" defaultValue={m.active ? "1" : "0"} options={[{ value: "1", label: "Có" }, { value: "0", label: "Đã nghỉ" }]} />
                  </div>
                </FcForm>
              ) : null}
            </li>
          ))}
        </ul>
      </Card>

      {viewer.admin ? (
        <Card>
          <SectionTitle>Thêm thành viên</SectionTitle>
          <FcForm action={addMember} submitLabel="Thêm">
            <input type="hidden" name="slug" value={slug} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="name" label="Họ tên" />
              <div className="grid gap-1.5">
                <span className="text-sm font-semibold">Giới tính</span>
                <FormSelect id="gender" name="gender" defaultValue="nam" options={[{ value: "nam", label: "Nam" }, { value: "nu", label: "Nữ" }]} />
              </div>
            </div>
          </FcForm>
        </Card>
      ) : null}
    </div>
  );
}
