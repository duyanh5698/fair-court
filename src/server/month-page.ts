import "server-only";

import { notFound } from "next/navigation";

import { requireGroupAccess } from "@/server/access";
import { findMonth, loadMonth } from "@/server/data";
import { parseYm } from "@/lib/form";

/** Page loader for /g/[slug]/m/[ym]/…: access checked, month loaded, 404 otherwise. */
export async function loadMonthPage(slug: string, ym: string) {
  const { group, members, viewer } = await requireGroupAccess(slug);
  const parsed = parseYm(ym);
  if (!parsed) notFound();
  const monthRow = await findMonth(group.id, parsed.year, parsed.month);
  if (!monthRow) notFound();
  const ctx = await loadMonth(group, monthRow);
  return { group, members, viewer, ctx };
}
