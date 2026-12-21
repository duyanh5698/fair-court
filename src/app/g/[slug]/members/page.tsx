import Link from "next/link";

import { Card, SectionTitle } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { QrUploader } from "@/components/fc/qr-uploader";
import { MemberAvatar } from "@/components/member-avatar";
import { FormSelect } from "@/components/form-select";
import { BANKS } from "@/lib/banks";
import { GENDER_LABEL } from "@/lib/fc-format";
import { addMember, saveBankAccount, updateMember, uploadQr, removeQr } from "@/server/actions/group";
import { requireGroupAccess } from "@/server/access";
import { loadGroupQrScope } from "@/server/data";

export const metadata = { title: "Thành viên" };

function GenderPicker({ defaultValue = "nam" }: { defaultValue?: string }) {
  return (
    <fieldset className="grid gap-1.5">
      <legend className="text-sm font-semibold">Giới tính</legend>
      <div className="grid grid-cols-2 gap-2">
        {[
          { value: "nam", label: "Nam" },
          { value: "nu", label: "Nữ" },
        ].map((g) => (
          <label key={g.value} className="cursor-pointer">
            <input type="radio" name="gender" value={g.value} defaultChecked={defaultValue === g.value} className="peer sr-only" />
            <span className="flex min-h-12 items-center justify-center rounded-[14px] border bg-background font-semibold transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
              {g.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default async function MembersPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { group, members, viewer } = await requireGroupAccess(slug);
  const scope = await loadGroupQrScope(group.id);
  const qrFor = (memberId: string, kind: "host" | "payer") => scope.qr.find((q) => q.memberId === memberId && q.kind === kind);
  const bankOptions = [{ value: "", label: "Chưa chọn" }, ...BANKS.map((b) => ({ value: b.code, label: `${b.shortName} (${b.code})` }))];
  const active = members.filter((m) => m.active);
  const retired = members.filter((m) => !m.active);

  return (
    <div className="grid gap-8">
      <header className="space-y-1">
        <p className="text-sm text-muted-foreground">{group.name}</p>
        <h1 className="font-heading text-3xl font-bold">Thành viên</h1>
        <p className="text-sm text-muted-foreground">{active.length} người đang chơi{retired.length ? ` · ${retired.length} đã nghỉ` : ""}</p>
      </header>

      {viewer.hostPass ? (
        <Card>
          <SectionTitle>Thêm thành viên</SectionTitle>
          <FcForm action={addMember} submitLabel="Thêm vào nhóm" pendingLabel="Đang thêm…">
            <input type="hidden" name="slug" value={slug} />
            <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
              <TextField name="name" label="Họ và tên" placeholder="Ví dụ: Nguyễn Văn An" />
              <div className="sm:w-56">
                <GenderPicker />
              </div>
            </div>
          </FcForm>
        </Card>
      ) : (
        <p className="rounded-[18px] border bg-card px-5 py-4 text-sm">
          Chỉ host mới thêm hoặc sửa thành viên.{" "}
          <Link href={`/g/${slug}/host`} className="font-semibold text-primary underline-offset-4 hover:underline">
            Vào chế độ host
          </Link>
        </p>
      )}

      <Card>
        <SectionTitle>Danh sách</SectionTitle>
        <ul className="grid gap-3">
          {members.map((m) => (
            <li key={m.id} className="rounded-[20px] border bg-background p-4">
              <div className="flex items-center gap-3">
                <MemberAvatar name={m.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{m.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {GENDER_LABEL[m.gender]}
                    {!m.active ? " · đã nghỉ" : ""}
                    {m.bankCode && m.bankAccount ? " · có tài khoản nhận tiền" : ""}
                    {qrFor(m.id, "host")?.hasImage ? " · có QR nhận phí" : ""}
                  </p>
                </div>
                {viewer.hostPass ? (
                  <details className="relative">
                    <summary className="cursor-pointer list-none rounded-full border px-3 py-1.5 text-sm font-semibold hover:bg-panel">Sửa</summary>
                    <div className="mt-3 grid gap-5 rounded-[18px] border bg-card p-4 sm:absolute sm:right-0 sm:z-40 sm:w-[min(92vw,420px)] sm:shadow-lg">
                      <FcForm action={updateMember} submitLabel="Lưu thông tin">
                        <input type="hidden" name="slug" value={slug} />
                        <input type="hidden" name="memberId" value={m.id} />
                        <TextField name="name" label="Họ và tên" defaultValue={m.name} />
                        <GenderPicker defaultValue={m.gender} />
                        <div className="grid gap-1.5">
                          <span className="text-sm font-semibold">Đang chơi</span>
                          <FormSelect id={`active-${m.id}`} name="active" defaultValue={m.active ? "1" : "0"} options={[{ value: "1", label: "Đang chơi" }, { value: "0", label: "Đã nghỉ" }]} />
                        </div>
                      </FcForm>
                      <div className="grid gap-3 border-t pt-4">
                        <p className="text-sm font-semibold">Tài khoản nhận tiền (VietQR)</p>
                        <FcForm action={saveBankAccount.bind(null, slug)} submitLabel="Lưu tài khoản">
                          <input type="hidden" name="memberId" value={m.id} />
                          <FormSelect id={`bank-${m.id}`} name="bankCode" options={bankOptions} defaultValue={m.bankCode ?? ""} placeholder="Chọn ngân hàng" />
                          <TextField name="bankAccount" label="Số tài khoản" defaultValue={m.bankAccount ?? ""} inputMode="numeric" />
                          <TextField name="bankHolder" label="Tên chủ tài khoản" defaultValue={m.bankHolder ?? ""} />
                        </FcForm>
                      </div>
                      <div className="grid gap-3 border-t pt-4">
                        <p className="text-sm font-semibold">Mã QR</p>
                        <QrUploader title="QR nhận phí (host)" memberId={m.id} kind="host" action={uploadQr.bind(null, slug)} removeAction={removeQr.bind(null, slug, m.id, "host")} hasImage={!!qrFor(m.id, "host")?.hasImage} />
                        <QrUploader title="QR hoàn trả (người đã ứng tiền)" memberId={m.id} kind="payer" action={uploadQr.bind(null, slug)} removeAction={removeQr.bind(null, slug, m.id, "payer")} hasImage={!!qrFor(m.id, "payer")?.hasImage} />
                      </div>
                    </div>
                  </details>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
