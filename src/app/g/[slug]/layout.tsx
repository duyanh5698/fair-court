import { notFound } from "next/navigation";

import { HeaderTools } from "@/components/header-tools";
import { AppBottomBar, AppSidebar } from "@/features/fc/app-nav";
import { AppTopBar } from "@/features/fc/app-top-bar";
import { getViewer } from "@/server/access";
import { findGroupBySlug } from "@/server/data";

/**
 * The frame of a group: a white sidebar on laptops, top and bottom bars on phones,
 * all on the pale page; white cards carry the content.
 */
export default async function GroupLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const group = await findGroupBySlug(slug);
  if (!group) notFound();
  const viewer = await getViewer(group);
  const shell = { admin: viewer.admin, hostPass: viewer.hostPass };

  if (!viewer.groupPass) {
    return <div className="min-h-page">{children}</div>;
  }

  return (
    <div className="flex min-h-page">
      <AppSidebar slug={slug} groupName={group.name} viewer={shell} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppTopBar slug={slug} groupName={group.name} viewer={shell} />
        <main className="@container relative mx-auto w-full max-w-[144rem] min-w-0 flex-1 px-4 pt-2 pb-36 md:px-8 md:pt-4 lg:pt-7 lg:pb-16">
          <HeaderTools className="right-8" />
          {children}
        </main>
      </div>
      <AppBottomBar slug={slug} />
    </div>
  );
}
