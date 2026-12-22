import Link from "next/link";

import { Card, SectionTitle } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { GenderPicker } from "@/components/fc/gender-picker";
import { Row, RowList } from "@/components/fc/row-list";
import { MemberEditDialog } from "@/features/fc/member-edit-dialog";
import { MemberAvatar } from "@/components/member-avatar";
import { BANKS } from "@/lib/banks";
import { GENDER_LABEL } from "@/lib/fc-format";
import { addMember } from "@/server/actions/group";
import { PageHeader } from "@/components/page-header";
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
    <div className="grid grid-cols-1 gap-6">
      <PageHeader title="Thành viên" description={`${active.length} người đang chơi${retired.length ? ` · ${retired.length} đã nghỉ` : ""}`} />

      {viewer.hostPass ? (
        <Card>
          <SectionTitle>Thêm thành viên</SectionTitle>
          <FcForm action={addMember} submitLabel="Thêm vào nhóm" pendingLabel="Đang thêm…">
            <input type="hidden" name="slug" value={slug} />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto] sm:items-start">
              <TextField name="name" label="Họ và tên" placeholder="Ví dụ: Nguyễn Văn An" />
              <div className="sm:w-56">
                <GenderPicker />
              </div>
            </div>
          </FcForm>
        </Card>
      ) : (
        <p className="rounded-3xl bg-card px-6 py-5 text-sm shadow-card">
          Chỉ host mới thêm hoặc sửa thành viên.{" "}
          <Link href={`/g/${slug}/host`} className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            Vào chế độ host
          </Link>
        </p>
      )}

      <Card>
        <SectionTitle>Danh sách</SectionTitle>
        {members.length === 0 ? <p className="text-sm text-muted-foreground">Chưa có thành viên nào.</p> : null}
        <RowList>
          {members.map((m) => (
            <Row key={m.id}>
                <MemberAvatar name={m.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate">{m.name}</p>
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
                    qr={{ host: !!qrFor(m.id, "host")?.hasImage, payer: !!qrFor(m.id, "payer")?.hasImage }}
                    bankOptions={bankOptions}
                  />
                ) : null}
            </Row>
          ))}
        </RowList>
      </Card>
    </div>
  );
}
