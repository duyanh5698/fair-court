import { notFound, redirect } from "next/navigation";

import { Card, SectionTitle } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { Button } from "@/components/ui/button";
import { getViewer } from "@/server/access";
import { findGroupBySlug, listMembers } from "@/server/data";
import { enterHostPin, pickMember } from "@/server/actions/group";
import { GENDER_LABEL } from "@/lib/fc-format";

export const metadata = { title: "Bạn là ai" };

export default async function ChoosePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const group = await findGroupBySlug(slug);
  if (!group) notFound();
  const members = await listMembers(group.id);
  const viewer = await getViewer(group, members);
  if (!viewer.groupPass) redirect(`/g/${slug}/pin`);
  const active = members.filter((m) => m.active);
  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <Card>
        <p className="text-sm text-muted-foreground">{group.name}</p>
        <h1 className="font-heading text-3xl font-bold">Bạn là ai?</h1>
        <p className="mt-2 text-muted-foreground">Chọn tên của bạn. Máy này sẽ nhớ lựa chọn cho lần sau.</p>
        {active.length === 0 ? (
          <p className="mt-6 text-muted-foreground">Nhóm chưa có thành viên. Nhờ admin thêm.</p>
        ) : (
          <ul className="mt-6 grid gap-2 sm:grid-cols-2">
            {active.map((m) => (
              <li key={m.id}>
                <form action={pickMember.bind(null, slug)}>
                  <input type="hidden" name="memberId" value={m.id} />
                  <Button type="submit" variant="outline" size="touch" className="w-full justify-between">
                    <span className="font-semibold">{m.name}</span>
                    <span className="text-xs text-muted-foreground">{GENDER_LABEL[m.gender]}</span>
                  </Button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <SectionTitle>Vào chế độ host</SectionTitle>
        <p className="text-sm text-muted-foreground">
          Host là người nhận phí buổi chơi và hoàn tiền cho người chi. Chỉ người được giao mới có mã host. Nhập mã host trên máy của bạn để thêm QR nhận phí và xem QR hoàn trả.
        </p>
        <div className="mt-4 max-w-sm">
          <FcForm action={enterHostPin.bind(null, slug)} submitLabel="Vào host">
            <TextField name="hostPin" label="Mã host (6 số)" inputMode="numeric" maxLength={6} autoComplete="off" />
          </FcForm>
        </div>
      </Card>
    </div>
  );
}
