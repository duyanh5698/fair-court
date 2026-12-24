import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";

import { Status } from "@/components/fc/badge";
import { Card } from "@/components/fc/card";
import { IconDisc } from "@/components/fc/stat-card";
import { BackLink, PageHeader } from "@/components/page-header";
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
      <div className="grid grid-cols-1 gap-6">
        <PageHeader context={group.name} title="Bạn đang ở chế độ host" tag={<Status tone="brand">Chế độ host</Status>} />
        <Card className="max-w-xl">
          <div className="flex items-center gap-4">
            <IconDisc icon={ShieldCheck} />
            <p className="text-sm">Trên máy này bạn được ghi buổi, điểm danh, khoản chi và thêm thành viên.</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 border-t border-dashed border-input pt-5">
            <Button asChild>
              <Link href={`/g/${slug}`}>
                Về trang nhóm
                <ArrowRight aria-hidden />
              </Link>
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
    <div className="grid grid-cols-1 gap-6">
      <PageHeader context={group.name} title="Vào chế độ host" />
      <Card className="max-w-xl">
        {viewer.admin ? (
          <p className="rounded-xl border border-primary/35 bg-brand-soft px-4 py-3 text-sm font-semibold text-accent-foreground">Bạn đăng nhập admin nên đã có quyền host.</p>
        ) : (
          <FcForm action={enterHostPin.bind(null, slug)} submitLabel="Vào host" pendingLabel="Đang kiểm tra…">
            <PinField name="hostPin" label="Mã host" />
          </FcForm>
        )}
      </Card>
      <p>
        <BackLink href={`/g/${slug}`}>Chỉ xem, quay về trang nhóm</BackLink>
      </p>
    </div>
  );
}
