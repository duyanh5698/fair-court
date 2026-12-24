import "server-only";

import { redirect } from "next/navigation";

import { hasGroupPass, hasHostPass, isAdmin } from "@/server/auth";
import { findGroupBySlug, listMembers, type GroupRow, type MemberRow } from "@/server/data";

export * from "@/lib/rules";

export type Viewer = {
  admin: boolean;
  /** Entered the group code on this device (or is admin) */
  groupPass: boolean;
  /** Entered the host code on this device (or is admin) */
  hostPass: boolean;
};

export async function getViewer(group: GroupRow): Promise<Viewer> {
  const admin = await isAdmin();
  const groupPass = admin || (await hasGroupPass(group.id, group.pinHash));
  const hostPass = admin || (await hasHostPass(group.id, group.hostPinHash));
  return { admin, groupPass, hostPass };
}

/** Page guard for reading a group: no group code, go to the code page. */
export async function requireGroupAccess(slug: string): Promise<{ group: GroupRow; members: MemberRow[]; viewer: Viewer }> {
  const group = await findGroupBySlug(slug);
  if (!group) redirect("/");
  const viewer = await getViewer(group);
  if (!viewer.groupPass) redirect(`/g/${slug}/pin`);
  return { group, members: await listMembers(group.id), viewer };
}

/** Page guard for host-only pages: show the host code page instead of an error. */
export async function requireHostAccess(slug: string) {
  const access = await requireGroupAccess(slug);
  if (!access.viewer.hostPass) redirect(`/g/${slug}/host`);
  return access;
}

/** Action guard for editing a member: the group code is enough, so people can fill in their own details. */
export async function requireMemberEdit(slug: string) {
  const group = await findGroupBySlug(slug);
  if (!group) throw new Error("Không tìm thấy nhóm.");
  const viewer = await getViewer(group);
  if (!viewer.groupPass) throw new Error("Hãy nhập mã nhóm trước.");
  return { group, members: await listMembers(group.id), viewer };
}

/** Action guard: throws a readable message (shown as a toast) when the caller is not a host. */
export async function requireGroupWrite(slug: string) {
  const access = await requireMemberEdit(slug);
  if (!access.viewer.hostPass) throw new Error("Chỉ host mới làm được việc này. Vào chế độ host bằng mã host.");
  return access;
}

/** For group-level admin actions (create month, pins, import): host or admin of that group. */
export async function requireManagerOfGroup(groupId: string) {
  const { getDb, schema } = await import("@/db");
  const { eq } = await import("drizzle-orm");
  const db = await getDb();
  const [group] = await db.select().from(schema.groups).where(eq(schema.groups.id, groupId)).limit(1);
  if (!group) throw new Error("Không tìm thấy nhóm.");
  const viewer = await getViewer(group);
  if (!viewer.hostPass) throw new Error("Chỉ host mới làm được việc này. Vào chế độ host bằng mã host.");
  return { group, viewer };
}
