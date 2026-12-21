import { notFound } from "next/navigation";

import { AppBottomBar, AppSidebar } from "@/features/fc/app-nav";
import { AppTopBar } from "@/features/fc/app-top-bar";
import { getViewer } from "@/server/access";
import { findGroupBySlug } from "@/server/data";

/**
 * Same frame as trip-management: sidebar on laptops, top and bottom bars on phones,
 * and the rounded mint-grey working panel behind the page content.
 */
export default async function GroupLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const group = await findGroupBySlug(slug);
  if (!group) notFound();
  const viewer = await getViewer(group);
  const shell = { admin: viewer.admin, hostPass: viewer.hostPass };

  if (!viewer.groupPass) {
    return <div className="min-h-dvh bg-background">{children}</div>;
  }

  return (
    <div className="flex min-h-dvh">
      <AppSidebar slug={slug} groupName={group.name} viewer={shell} />
      <div className="flex min-w-0 flex-1 flex-col lg:py-4 lg:pr-4">
        <AppTopBar slug={slug} groupName={group.name} viewer={shell} />
        <main className="@container min-w-0 flex-1 space-y-10 bg-panel px-4 pt-6 pb-36 md:px-8 md:pt-8 md:pb-28 lg:rounded-[44px] lg:px-10 lg:pb-16 lg:pt-10">
          {children}
        </main>
      </div>
      <AppBottomBar slug={slug} />
    </div>
  );
}
