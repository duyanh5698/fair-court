import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";

import { Card } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { Button } from "@/components/ui/button";
import { leaveHostMode } from "@/server/actions/group";
import { enterHostPin } from "@/server/actions/group";
import { getViewer } from "@/server/access";
import { findGroupBySlug } from "@/server/data";

export const metadata = { title: "Chế độ host" };

export default async function HostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const group = await findGroupBySlug(slug);
  if (!group) notFound();
  const viewer = await getViewer(group);
  if (!viewer.groupPass) redirect(`/g/${slug}/pin`);

  if (viewer.hostPass && !viewer.admin) {
    return (
      <div className="mx-auto grid max-w-xl gap-6">
        <Card>
          <div className="flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <ShieldCheck className="size-6" aria-hidden />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">{group.name}</p>
              <h1 className="font-heading text-2xl font-bold">Bạn đang ở chế độ host</h1>
            </div>
          </div>
          <p className="mt-4 text-sm">Trên máy này bạn được ghi buổi, điểm danh, khoản chi, phí, tất toán và thêm thành viên.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link href={`/g/${slug}`}>Về trang nhóm</Link>
            </Button>
            <form action={leaveHostMode.bind(null, slug)}>
              <Button type="submit" variant="outline">Thoát chế độ host</Button>
            </form>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-xl gap-6">
      <Card>
        <p className="text-sm text-muted-foreground">{group.name}</p>
        <h1 className="font-heading text-2xl font-bold">Vào chế độ host</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Host được ghi buổi, điểm danh, khoản chi, phí và tất toán. Mọi người khác chỉ xem. Nhập mã host (6 số) để vào; trên máy này sẽ nhớ cho đến khi bạn thoát.
        </p>
        {viewer.admin ? (
          <p className="mt-4 rounded-[14px] bg-brand-soft px-4 py-3 text-sm font-semibold text-primary">Bạn đăng nhập admin nên đã có quyền host.</p>
        ) : (
          <div className="mt-5">
            <FcForm action={enterHostPin.bind(null, slug)} submitLabel="Vào host" pendingLabel="Đang kiểm tra…">
              <TextField name="hostPin" label="Mã host (6 số)" inputMode="numeric" maxLength={6} autoComplete="off" />
            </FcForm>
          </div>
        )}
      </Card>
      <p className="text-center text-sm">
        <Link href={`/g/${slug}`} className="font-semibold text-primary underline-offset-4 hover:underline">
          Chỉ xem, quay về trang nhóm
        </Link>
      </p>
    </div>
  );
}
