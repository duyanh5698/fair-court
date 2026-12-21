import { notFound, redirect } from "next/navigation";

import { Card } from "@/components/fc/card";
import { FcForm } from "@/components/fc/form";
import { PinCodeInput } from "@/components/pin-code-input";
import { getViewer } from "@/server/access";
import { findGroupBySlug } from "@/server/data";
import { enterGroup } from "@/server/actions/group";

export const metadata = { title: "Vào nhóm" };

export default async function PinPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const group = await findGroupBySlug(slug);
  if (!group) notFound();
  const viewer = await getViewer(group);
  if (viewer.groupPass) redirect(`/g/${slug}`);
  return (
    <div className="mx-auto max-w-md p-4 py-16">
      <Card>
        <p className="text-sm text-muted-foreground">Nhóm</p>
        <h1 className="font-heading text-3xl font-bold">{group.name}</h1>
        <p className="mt-2 text-muted-foreground">Nhập mã nhóm 6 số để xem các tháng, buổi chơi và tiền từng người.</p>
        <div className="mt-6">
          <FcForm action={enterGroup.bind(null, slug)} submitLabel="Vào xem" pendingLabel="Đang kiểm tra…">
            <PinCodeInput name="pin" label="Mã nhóm" autoFocus />
          </FcForm>
        </div>
        <p className="mt-5 text-sm text-muted-foreground">Bạn là host? Vào nhóm xong, bấm “Vào chế độ host” ở thanh bên và nhập mã host.</p>
      </Card>
    </div>
  );
}
