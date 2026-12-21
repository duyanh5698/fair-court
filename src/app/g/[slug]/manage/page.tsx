import { notFound } from "next/navigation";

import { GroupManage } from "@/features/fc/group-manage";
import { requireHostAccess } from "@/server/access";
import { findGroupBySlug, listMonths } from "@/server/data";

export const metadata = { title: "Quản lý nhóm" };

/** Host (host PIN on this device) and admin manage the group here. Only deleting the group is admin-only. */
export default async function ManagePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { group, members } = await requireHostAccess(slug);
  if (!(await findGroupBySlug(slug))) notFound();
  const months = await listMonths(group.id);
  return <GroupManage slug={slug} groupName={group.name} members={members} months={months} />;
}
