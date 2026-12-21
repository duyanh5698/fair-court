import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getViewer } from "@/server/access";
import { viewerCanSeeQr } from "@/server/qr-visibility";
import { findGroupBySlug } from "@/server/data";

export const dynamic = "force-dynamic";

/** Serves a member's QR image: host QR to everyone with the group code, payer QR to hosts only. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; memberId: string; kind: string }> }) {
  const { slug, memberId, kind } = await params;
  if (kind !== "host" && kind !== "payer") return new Response("Not found", { status: 404 });
  const group = await findGroupBySlug(slug);
  if (!group) return new Response("Not found", { status: 404 });
  const viewer = await getViewer(group);
  if (!viewer.groupPass) return new Response("Forbidden", { status: 403 });
  if (!viewerCanSeeQr(viewer, kind)) return new Response("Forbidden", { status: 403 });

  const db = await getDb();
  const [row] = (await db.select().from(schema.memberQrCodes).where(eq(schema.memberQrCodes.memberId, memberId))).filter((r) => r.kind === kind);
  if (!row?.image) return new Response("Not found", { status: 404 });
  const match = row.image.match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/);
  if (!match) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(match[2], "base64"), {
    headers: { "Content-Type": match[1], "Cache-Control": "private, no-cache" },
  });
}
