import Link from "next/link";
import { ArrowRight, Eye, UserPlus, Users } from "lucide-react";

import { Badge } from "@/components/fc/badge";
import { Card, SectionTitle } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { GenderPicker } from "@/components/fc/gender-picker";
import { Notice } from "@/components/fc/notice";
import { Row, RowList } from "@/components/fc/row-list";
import { MemberEditDialog } from "@/features/fc/member-edit-dialog";
import { MemberAvatar } from "@/components/member-avatar";
import { Button } from "@/components/ui/button";
import { BANKS } from "@/lib/banks";
import { GENDER_LABEL } from "@/lib/fc-format";
import { cn } from "@/lib/utils";
import { addMember } from "@/server/actions/group";
import { PageHeader } from "@/components/page-header";
import { requireGroupAccess } from "@/server/access";
import { loadGroupQrScope } from "@/server/data";

export const metadata = { title: "Thành viên" };

/** People in one to three columns; each column's first person has no line above */
const people = "divide-y-0 @5xl:grid-cols-2 @5xl:gap-x-10 @[88rem]:grid-cols-3";
const person =
  "border-t first:border-t-0 @5xl:last:pb-3 @5xl:[&:nth-child(-n+2)]:border-t-0 @5xl:[&:nth-child(-n+2)]:pt-0 @[88rem]:[&:nth-child(-n+3)]:border-t-0 @[88rem]:[&:nth-child(-n+3)]:pt-0";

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
      <PageHeader title="Thành viên" description={`${active.length} người đang chơi${retired.length ? `, ${retired.length} đã nghỉ` : ""}`} />

      <div className={cn("grid grid-cols-1 items-start gap-6", viewer.hostPass && "@[80rem]:grid-cols-[24rem_minmax(0,1fr)]")}>
        {viewer.hostPass ? (
          <Card>
            <SectionTitle icon={UserPlus}>Thêm thành viên</SectionTitle>
            <FcForm action={addMember} submitLabel="Thêm vào nhóm" pendingLabel="Đang thêm…">
              <input type="hidden" name="slug" value={slug} />
              <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-[1fr_auto] sm:items-start @[80rem]:grid-cols-1">
                <TextField required name="name" label="Họ và tên" placeholder="Ví dụ: Nguyễn Văn An" />
                <div className="sm:w-56 @[80rem]:w-auto">
                  <GenderPicker />
                </div>
              </div>
            </FcForm>
          </Card>
        ) : (
          <Notice
            icon={Eye}
            action={
              <Button asChild variant="outline" size="sm">
                <Link href={`/g/${slug}/host`}>
                  Vào chế độ host
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
            }
          >
            <p>Chỉ host mới thêm được thành viên mới.</p>
          </Notice>
        )}

        <div className="@container min-w-0">
          <Card>
            <SectionTitle icon={Users}>Danh sách</SectionTitle>
            {members.length === 0 ? <p className="text-sm text-muted-foreground">Chưa có thành viên nào.</p> : null}
            <RowList className={people}>
              {members.map((m) => (
                <Row key={m.id} className={person}>
                  <MemberAvatar name={m.name} />
                  <div className="min-w-0 flex-1">
                    <p className={m.active ? "truncate font-bold" : "truncate font-bold text-muted-foreground"}>{m.name}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Badge>{GENDER_LABEL[m.gender]}</Badge>
                      {!m.active ? <Badge tone="warning">Đã nghỉ</Badge> : null}
                      {m.bankCode && m.bankAccount ? <Badge tone="positive">Có tài khoản nhận tiền</Badge> : null}
                      {qrFor(m.id, "host")?.hasImage ? <Badge tone="positive">Có QR nhận phí</Badge> : null}
                    </p>
                  </div>
                  <MemberEditDialog
                    slug={slug}
                    member={{ id: m.id, name: m.name, gender: m.gender, active: m.active, bankCode: m.bankCode, bankAccount: m.bankAccount, bankHolder: m.bankHolder }}
                    qr={{ host: !!qrFor(m.id, "host")?.hasImage, payer: !!qrFor(m.id, "payer")?.hasImage }}
                    bankOptions={bankOptions}
                  />
                </Row>
              ))}
            </RowList>
          </Card>
        </div>
      </div>
    </div>
  );
}
