import { notFound } from "next/navigation";

import { SiteHeader } from "@/components/fc/site-header";
import { getViewer } from "@/server/access";
import { findGroupBySlug, listMembers } from "@/server/data";

export default async function GroupLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const group = await findGroupBySlug(slug);
  if (!group) notFound();
  const members = await listMembers(group.id);
  const viewer = await getViewer(group, members);
  return (
    <div className="min-h-screen bg-panel">
      {viewer.groupPass ? <SiteHeader slug={slug} groupName={group.name} viewer={viewer} /> : null}
      <main className="mx-auto max-w-6xl px-4 py-6 pb-28">{children}</main>
    </div>
  );
}
