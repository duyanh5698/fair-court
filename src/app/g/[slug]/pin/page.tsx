import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { CourtMat } from "@/components/court-lines";
import { FcForm, PinField } from "@/components/fc/form";
import { SubmitButton } from "@/components/form-parts";
import { ThemeToggle } from "@/components/theme-toggle";
import { pageTitle } from "@/lib/fonts";
import { cn } from "@/lib/utils";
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
    <div className="flex min-h-dvh flex-col px-4 pb-8 md:px-8">
      <header className="flex h-16 shrink-0 items-center justify-between">
        <Link
          href="/"
          className="-ml-1.5 inline-flex min-h-11 items-center gap-0.5 rounded-lg pr-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <ChevronLeft className="size-5" aria-hidden />
          Tất cả nhóm
        </Link>
        <ThemeToggle className="-mr-2" />
      </header>

      <main className="@container flex flex-1 flex-col">
        <div className="mx-auto grid w-full max-w-md overflow-hidden rounded-3xl bg-card p-2 shadow-card sm:my-auto @3xl:max-w-4xl @3xl:grid-cols-2">
          <CourtMat className="flex min-h-44 items-end rounded-2xl p-5 @md:p-8 @3xl:min-h-[460px] @3xl:p-10" lines="w-[118%] [mask-image:linear-gradient(to_bottom,#000_15%,transparent_70%)] @3xl:w-[205%] @3xl:rotate-90 @3xl:[mask-image:linear-gradient(to_left,#000_40%,transparent_88%)]">
            <h1 className={cn(pageTitle, "line-clamp-3")}>{group.name}</h1>
          </CourtMat>
          <div className="flex min-w-0 flex-col justify-center p-5 @md:p-8 @3xl:p-10">
            <FcForm action={enterGroup.bind(null, slug)} noSubmit className="grid-cols-1 gap-6">
              <PinField name="pin" label="Nhập mã nhóm" />
              <SubmitButton pendingLabel="Đang kiểm tra…" className="w-full">
                Vào xem
              </SubmitButton>
            </FcForm>
          </div>
        </div>
      </main>
    </div>
  );
}
