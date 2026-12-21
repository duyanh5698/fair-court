import { FcForm } from "@/components/fc/form";
import { Card } from "@/components/fc/card";
import { MonthNav } from "@/components/fc/month-nav";
import { saveAttendanceGrid } from "@/server/actions/money";
import { canManageSession } from "@/server/access";
import { loadMonthPage } from "@/server/month-page";
import { weekdayDate } from "@/lib/fc-format";

export const metadata = { title: "Điểm danh tháng" };

export default async function AttendancePage({ params }: { params: Promise<{ slug: string; ym: string }> }) {
  const { slug, ym } = await params;
  const { members, viewer, ctx } = await loadMonthPage(slug, ym);
  const activeMembers = members.filter((m) => m.active || ctx.sessions.some((s) => s.attendeeIds.includes(m.id)));
  const editable = new Map(ctx.sessions.map((s) => [s.id, canManageSession(viewer, s, ctx.month.status)]));
  const anyEditable = [...editable.values()].some(Boolean);

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm text-muted-foreground">{ctx.group.name}</p>
        <h1 className="font-heading text-3xl font-bold">Điểm danh cả tháng</h1>
        <p className="text-sm text-muted-foreground">
          Giống bảng x trong file Excel. Bạn chỉ sửa được cột của buổi mình là host; các cột khác khoá.
        </p>
      </div>
      <MonthNav slug={slug} ym={ym} active="/attendance" />

      {ctx.sessions.length === 0 ? (
        <Card>
          <p className="text-muted-foreground">Chưa có buổi nào. Thêm buổi ở tab Buổi trước.</p>
        </Card>
      ) : (
        <Card className="p-0">
          <FcForm action={saveAttendanceGrid.bind(null, slug, ym)} submitLabel="Lưu điểm danh cả tháng" className="p-4" noSubmit={!anyEditable}>
            <div className="overflow-x-auto">
              <table className="min-w-max border-separate border-spacing-0 text-sm">
                <thead>
                  <tr>
                    <th className="sticky left-0 z-10 bg-card px-3 py-2 text-left font-semibold">Người</th>
                    {ctx.sessions.map((s) => (
                      <th key={s.id} className="px-2 py-2 text-center font-semibold whitespace-nowrap">
                        <a href={`/g/${slug}/s/${s.id}`} className="underline-offset-4 hover:underline">
                          {weekdayDate(s.playDate)}
                        </a>
                        {s.status === "cancelled" ? <div className="text-xs font-normal text-destructive">huỷ</div> : null}
                        {!editable.get(s.id) ? null : <div className="text-xs font-normal text-primary">của bạn</div>}
                      </th>
                    ))}
                    <th className="px-3 py-2 font-semibold">Tổng</th>
                  </tr>
                </thead>
                <tbody>
                  {activeMembers.map((m) => {
                    const count = ctx.sessions.filter((s) => s.attendeeIds.includes(m.id)).length;
                    return (
                      <tr key={m.id} className="border-t">
                        <td className="sticky left-0 z-10 bg-card px-3 py-2 font-semibold whitespace-nowrap">
                          {m.name} <span className="text-xs font-normal text-muted-foreground">{m.gender === "nam" ? "N" : "Nữ"}</span>
                        </td>
                        {ctx.sessions.map((s) => {
                          const can = editable.get(s.id);
                          const checked = s.attendeeIds.includes(m.id);
                          return (
                            <td key={s.id} className="px-2 py-2 text-center">
                              {can ? <input type="hidden" name={`s__${s.id}`} value="1" /> : null}
                              <input
                                type="checkbox"
                                name={can ? `a__${s.id}__${m.id}` : undefined}
                                value="1"
                                defaultChecked={checked}
                                disabled={!can}
                                aria-label={`${m.name} ${weekdayDate(s.playDate)}`}
                                className="size-5 accent-primary disabled:opacity-40"
                              />
                            </td>
                          );
                        })}
                        <td className="px-3 py-2 text-center font-semibold">{count}</td>
                      </tr>
                    );
                  })}
                  <tr className="border-t font-semibold">
                    <td className="sticky left-0 z-10 bg-card px-3 py-2">Số người</td>
                    {ctx.sessions.map((s) => (
                      <td key={s.id} className="px-2 py-2 text-center">{s.attendeeIds.length}</td>
                    ))}
                    <td className="px-3 py-2 text-center">{ctx.ledger.totals.lessons}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </FcForm>
        </Card>
      )}
    </div>
  );
}
