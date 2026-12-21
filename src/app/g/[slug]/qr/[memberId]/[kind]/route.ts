import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { canSeeQrInGroup, getViewer } from "@/server/access";
import { findGroupBySlug, listMembers, loadGroupQrScope } from "@/server/data";

export const dynamic = "force-dynamic";

/** Serves a member's QR image only to viewers allowed to see it (PLANNER §3.4). */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; memberId: string; kind: string }> }) {
  const { slug, memberId, kind } = await params;
  if (kind !== "host" && kind !== "payer") return new Response("Not found", { status: 404 });
  const group = await findGroupBySlug(slug);
  if (!group) return new Response("Not found", { status: 404 });
  const members = await listMembers(group.id);
  const viewer = await getViewer(group, members);
  if (!viewer.groupPass) return new Response("Forbidden", { status: 403 });

  const scope = await loadGroupQrScope(group.id);
  if (!canSeeQrInGroup(viewer, { memberId, kind }, scope)) return new Response("Forbidden", { status: 403 });

  const db = await getDb();
  const [row] = await db
    .select()
    .from(schema.memberQrCodes)
    .where(eq(schema.memberQrCodes.memberId, memberId))
    .then((rows) => rows.filter((r) => r.kind === kind));
  if (!row?.image) return new Response("Not found", { status: 404 });
  const match = row.image.match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/);
  if (!match) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(match[2], "base64"), {
    headers: {
      "Content-Type": match[1],
      "Cache-Control": "private, no-cache",
    },
  });
}
