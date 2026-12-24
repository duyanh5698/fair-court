import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { Door } from "@/components/fc/door";
import { FcForm, PinField } from "@/components/fc/form";
import { SubmitButton } from "@/components/form-parts";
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

  const isHost = viewer.hostPass && !viewer.admin;
  const home = `/g/${slug}`;
  return (
    // As tall as the page less its paddings, so the door stands in the middle; at the top, room for the frame's tools
    <div className="flex lg:min-h-[calc(100dvh-var(--band)-5.75rem)] lg:pt-16">
      <Door
        // On phones the bar right above already says it
        name={<span className="hidden @3xl:inline">{group.name}</span>}
        title={isHost ? "Bạn đang ở chế độ host" : "Vào chế độ host"}
        description={
          isHost
            ? "Trên máy này bạn được ghi buổi, điểm danh, khoản chi và thêm thành viên."
            : viewer.admin
              ? "Bạn đăng nhập admin nên đã có quyền host."
              : "Nhập mã host gồm 6 số."
        }
      >
        {isHost || viewer.admin ? (
          <Button asChild size="touch">
            <Link href={home}>Về trang nhóm</Link>
          </Button>
        ) : (
          <>
            <FcForm action={enterHostPin.bind(null, slug)} noSubmit>
              <PinField name="hostPin" label="Mã host" />
              <SubmitButton pendingLabel="Đang kiểm tra…" className="w-full">
                Vào host
              </SubmitButton>
            </FcForm>
            <Button asChild size="touch" variant="outline">
              <Link href={home}>Chỉ xem, quay về trang nhóm</Link>
            </Button>
          </>
        )}
        {isHost ? (
          <form action={leaveHostMode.bind(null, slug)}>
            <Button type="submit" size="touch" variant="outline" className="w-full">
              Thoát chế độ host
            </Button>
          </form>
        ) : null}
      </Door>
    </div>
  );
}
