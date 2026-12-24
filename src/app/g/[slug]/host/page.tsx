import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";

import { Card } from "@/components/fc/card";
import { FcForm, PinField } from "@/components/fc/form";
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
      <div className="mx-auto grid max-w-xl grid-cols-1 gap-6 lg:mt-6">
        <Card>
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-accent-foreground">
              <ShieldCheck className="size-5.5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground wrap-anywhere">{group.name}</p>
              <h1 className="fc-title text-2xl leading-tight">Bạn đang ở chế độ host</h1>
            </div>
          </div>
          <p className="mt-4 text-sm">Trên máy này bạn được ghi buổi, điểm danh, khoản chi và thêm thành viên.</p>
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
    <div className="mx-auto grid max-w-xl grid-cols-1 gap-6 lg:mt-6">
      <Card>
        <p className="text-sm text-muted-foreground wrap-anywhere">{group.name}</p>
        <h1 className="fc-title text-2xl leading-tight">Vào chế độ host</h1>
        {viewer.admin ? (
          <p className="mt-4 rounded-xl bg-brand-soft px-4 py-3 text-sm text-accent-foreground">Bạn đăng nhập admin nên đã có quyền host.</p>
        ) : (
          <div className="mt-5">
            <FcForm action={enterHostPin.bind(null, slug)} submitLabel="Vào host" pendingLabel="Đang kiểm tra…">
              <PinField name="hostPin" label="Mã host" />
            </FcForm>
          </div>
        )}
      </Card>
      <p className="text-center text-sm">
        <Link href={`/g/${slug}`} className="rounded-sm font-medium text-accent-foreground underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          Chỉ xem, quay về trang nhóm
        </Link>
      </p>
    </div>
  );
}
