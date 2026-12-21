import "server-only";

import { getChosenMemberId, hasGroupPass, hasHostPass, isAdmin } from "@/server/auth";
import {
  findGroupBySlug,
  type GroupRow,
  type MemberRow,
} from "@/server/data";
import { getDb, schema } from "@/db";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export * from "@/lib/rules";

export type Viewer = {
  admin: boolean;
  /** Entered the group PIN (or is admin) */
  groupPass: boolean;
  /** Entered the host PIN on this device (or is admin) */
  hostPass: boolean;
  /** The member this device says it is ("Tôi là ai"), if still active in the group */
  memberId: string | null;
  memberName: string | null;
};

export async function getViewer(group: GroupRow, members: MemberRow[]): Promise<Viewer> {
  const admin = await isAdmin();
  const groupPass = admin || (await hasGroupPass(group.id, group.pinHash));
  const hostPass = admin || (await hasHostPass(group.id, group.hostPinHash));
  const chosen = await getChosenMemberId(group.id);
  const member = chosen ? members.find((m) => m.id === chosen && m.active) : undefined;
  return { admin, groupPass, hostPass, memberId: member?.id ?? null, memberName: member?.name ?? null };
}

/** Page guard: PIN first, then "Tôi là ai". Admin passes both. */
export async function requireGroupAccess(slug: string, options: { needIdentity?: boolean } = {}) {
  const group = await findGroupBySlug(slug);
  if (!group) redirect("/");
  const members = await listMembersOf(group.id);
  const viewer = await getViewer(group, members);
  if (!viewer.groupPass) redirect(`/g/${slug}/pin`);
  if (options.needIdentity !== false && !viewer.admin && !viewer.memberId) redirect(`/g/${slug}/choose`);
  return { group, members, viewer };
}

/** Action guard: throws a readable error instead of redirecting. */
export async function requireGroupWrite(slug: string) {
  const group = await findGroupBySlug(slug);
  if (!group) throw new Error("Không tìm thấy nhóm.");
  const members = await listMembersOf(group.id);
  const viewer = await getViewer(group, members);
  if (!viewer.groupPass) throw new Error("Hãy nhập mã nhóm trước.");
  if (!viewer.admin && !viewer.memberId) throw new Error("Hãy chọn bạn là ai trước.");
  return { group, members, viewer };
}

async function listMembersOf(groupId: string): Promise<MemberRow[]> {
  const db = await getDb();
  return db.select().from(schema.members).where(eq(schema.members.groupId, groupId));
}

