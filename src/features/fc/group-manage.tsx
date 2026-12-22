import Link from "next/link";

import { Card, SectionTitle } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { MonthCreateForm } from "@/components/fc/month-create-form";
import { Button } from "@/components/ui/button";
import { setMonthLock, updateGroupPins, updateMonthSettings } from "@/server/actions/admin";
import { CreateMonthDialog } from "@/features/fc/create-month-dialog";
import type { MemberRow, MonthRow } from "@/server/data";
import { SHORTFALL_LABEL } from "@/lib/fc-format";
import { monthTitle } from "@/lib/form";
import { formatVND } from "@/lib/money";

/** Group management for hosts (and admin) at /g/[slug]/manage. */
export function GroupManage({
  slug,
  groupName,
  months,
  backHref,
  backLabel = "Quay lại",
  bare = false,
}: {
  slug: string;
  groupName: string;
  members: MemberRow[];
  months: MonthRow[];
  backHref?: string;
  backLabel?: string;
  /** Inside a popup: no page heading, no outer width limit */
  bare?: boolean;
}) {
  const now = new Date();
  return (
    <div className={bare ? "grid gap-6" : "mx-auto grid max-w-4xl gap-6 px-1 py-2"}>
      {bare ? null : <div>
        {backHref ? (
          <Link href={backHref} className="text-sm text-muted-foreground underline-offset-4 hover:underline">
            ← {backLabel}
          </Link>
        ) : null}
        <h1 className="font-heading text-3xl font-bold">{groupName}</h1>
        <p className="text-sm text-muted-foreground">
          <Link href={`/g/${slug}`} className="underline underline-offset-4">Về trang nhóm</Link> · {months.length} tháng
        </p>
      </div>}

      <div className="flex justify-end">
        <CreateMonthDialog key={months.length}>
          <MonthCreateForm slug={slug} year={now.getFullYear()} month={now.getMonth() + 1} />
        </CreateMonthDialog>
      </div>

      <Card>
        <SectionTitle>Các tháng</SectionTitle>
        {months.length === 0 ? <p className="text-muted-foreground">Chưa có tháng nào. Bấm “Tạo tháng mới” ở trên cùng.</p> : null}
        <ul className="grid gap-4">
          {months.map((m) => (
            <li key={m.id} className="rounded-[20px] border bg-background p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link href={`/g/${slug}/m/${m.year}-${String(m.month).padStart(2, "0")}`} className="font-heading text-lg font-bold underline-offset-4 hover:underline">
                  {monthTitle(m.year, m.month)}
                </Link>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">{m.status === "settled" ? "Đã chốt" : "Đang mở"}</span>
                  <FcForm action={setMonthLock} noSubmit>
                    <input type="hidden" name="monthId" value={m.id} />
                    <input type="hidden" name="status" value={m.status === "settled" ? "open" : "settled"} />
                    <Button type="submit" variant="outline" size="sm">{m.status === "settled" ? "Mở khoá" : "Khoá tháng"}</Button>
                  </FcForm>
                </div>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                giá sân mặc định {formatVND(m.courtFeeDefault)} · {SHORTFALL_LABEL[m.shortfallMode]}
              </p>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-semibold text-primary">Sửa giá sân mặc định</summary>
                <div className="mt-3">
                  <FcForm action={updateMonthSettings} submitLabel="Lưu cài đặt tháng">
                    <input type="hidden" name="monthId" value={m.id} />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <TextField name="courtFee" label="Giá sân mặc định" defaultValue={String(m.courtFeeDefault)} />
                    </div>
                  </FcForm>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <SectionTitle>Đổi mã nhóm và mã host</SectionTitle>
        <FcForm action={updateGroupPins} submitLabel="Đổi mã">
          <input type="hidden" name="slug" value={slug} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="pin" label="Mã nhóm mới (để trống nếu giữ)" inputMode="numeric" maxLength={6} />
            <TextField name="hostPin" label="Mã host mới (để trống nếu giữ)" inputMode="numeric" maxLength={6} />
          </div>
        </FcForm>
      </Card>
    </div>
  );
}
