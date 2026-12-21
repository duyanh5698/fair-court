import { notFound } from "next/navigation";

import { requireGroupAccess } from "@/server/access";
import { buildMonthWorkbook } from "@/server/excel-export";
import { loadMonthBySlugAndYm } from "@/server/data";
import { parseYm } from "@/lib/form";

export const dynamic = "force-dynamic";

/** Monthly Excel download (sheets: the month as in the file, per-day ledger, settlement). */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; ym: string }> }) {
  const { slug, ym } = await params;
  await requireGroupAccess(slug);
  const parsed = parseYm(ym);
  if (!parsed) notFound();
  const ctx = await loadMonthBySlugAndYm(slug, parsed.year, parsed.month);
  if (!ctx) notFound();
  const buffer = await buildMonthWorkbook(ctx);
  const filename = `chi-phi-cau-long-thang${parsed.month}-${parsed.year}.xlsx`;
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
