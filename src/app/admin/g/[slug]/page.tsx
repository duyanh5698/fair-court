import { notFound, redirect } from "next/navigation";

import { GroupManage } from "@/features/fc/group-manage";
import { isAdmin } from "@/server/auth";
import { findGroupBySlug, listMembers, listMonths } from "@/server/data";

export const metadata = { title: "Quản trị nhóm" };

export default async function AdminGroup({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(await isAdmin())) redirect("/admin/login");
  const group = await findGroupBySlug(slug);
  if (!group) notFound();
  const [members, months] = await Promise.all([listMembers(group.id), listMonths(group.id)]);
  return <GroupManage slug={slug} groupName={group.name} members={members} months={months} backHref="/admin" backLabel="Quản trị" />;
}
