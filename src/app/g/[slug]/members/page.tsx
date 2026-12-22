import Link from "next/link";

import { Card, SectionTitle } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { GenderPicker } from "@/components/fc/gender-picker";
import { MemberEditDialog } from "@/features/fc/member-edit-dialog";
import { MemberAvatar } from "@/components/member-avatar";
import { BANKS } from "@/lib/banks";
import { GENDER_LABEL } from "@/lib/fc-format";
import { addMember } from "@/server/actions/group";
import { requireGroupAccess } from "@/server/access";
import { loadGroupQrScope } from "@/server/data";

export const metadata = { title: "Thành viên" };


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
                  <MemberEditDialog
                    slug={slug}
                    member={{ id: m.id, name: m.name, gender: m.gender, active: m.active, bankCode: m.bankCode, bankAccount: m.bankAccount, bankHolder: m.bankHolder }}
                    qr={{ host: { hasImage: !!qrFor(m.id, "host")?.hasImage, version: qrFor(m.id, "host")?.version ?? 0 }, payer: { hasImage: !!qrFor(m.id, "payer")?.hasImage, version: qrFor(m.id, "payer")?.version ?? 0 } }}
                    bankOptions={bankOptions}
                  />
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
