import { notFound, redirect } from "next/navigation";

import { Door } from "@/components/fc/door";
import { FcForm, PinField } from "@/components/fc/form";
import { SubmitButton } from "@/components/form-parts";
import { BackLink } from "@/components/page-header";
import { ThemeToggle } from "@/components/theme-toggle";
import { getViewer } from "@/server/access";
import { findGroupBySlug } from "@/server/data";
import { enterGroup } from "@/server/actions/group";

export const metadata = { title: "Vào nhóm" };

/** The group's door: its name on the court mat, next to the code. */
export default async function PinPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const group = await findGroupBySlug(slug);
  if (!group) notFound();
  const viewer = await getViewer(group);
  if (viewer.groupPass) redirect(`/g/${slug}`);
  return (
    <div className="flex min-h-page flex-col px-4 pb-8 md:px-8">
      <header className="flex h-18 shrink-0 items-center justify-between">
        <BackLink href="/">Tất cả nhóm</BackLink>
        <ThemeToggle round className="size-11" />
      </header>

      <main className="@container flex flex-1 flex-col">
        <Door name={group.name} title="Vào nhóm" description="Nhập mã nhóm gồm 6 số." className="max-sm:my-0">
          <FcForm action={enterGroup.bind(null, slug)} noSubmit>
            <PinField name="pin" label="Mã nhóm" />
            <SubmitButton pendingLabel="Đang kiểm tra…" className="w-full">
              Vào xem
            </SubmitButton>
          </FcForm>
        </Door>
      </main>
    </div>
  );
}
