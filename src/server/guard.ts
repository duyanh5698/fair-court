import "server-only";

import { requireGroupWrite } from "@/server/access";
import { loadMonth, findMonth, type MonthContext } from "@/server/data";
import { parseYm } from "@/lib/form";

/** Write guard for a month: identity + PIN checked, month found. */
export async function requireMonthWrite(slug: string, ym: string) {
  const access = await requireGroupWrite(slug);
  const parsed = parseYm(ym);
  if (!parsed) throw new Error("Tháng không hợp lệ.");
  const monthRow = await findMonth(access.group.id, parsed.year, parsed.month);
  if (!monthRow) throw new Error("Không tìm thấy tháng.");
  const ctx: MonthContext = await loadMonth(access.group, monthRow);
  return { ...access, ctx };
}
