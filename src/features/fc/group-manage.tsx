import Link from "next/link";

import { Card, SectionTitle } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { MonthCreateForm } from "@/components/fc/month-create-form";
import { PageHeader } from "@/components/page-header";
import { SubmitButton } from "@/components/form-parts";
import { setMonthLock, updateGroupPins, updateMonthSettings } from "@/server/actions/admin";
import { CreateMonthDialog } from "@/features/fc/create-month-dialog";
import type { MemberRow, MonthRow } from "@/server/data";
import { todayInVietnam } from "@/lib/dates";
import { SHORTFALL_LABEL } from "@/lib/fc-format";
import { monthTitle } from "@/lib/form";
import { formatVND } from "@/lib/money";

/** Group management for hosts (and admin) at /g/[slug]/manage. */
export function GroupManage({
  slug,
  groupName,
  months,
  bare = false,
}: {
  slug: string;
  groupName: string;
  members: MemberRow[];
  months: MonthRow[];
  /** Inside a popup: no page heading, no outer width limit */
  bare?: boolean;
}) {
  const [thisYear, thisMonth] = todayInVietnam().split("-").map(Number);
  const createMonth = (
    <CreateMonthDialog>
      <MonthCreateForm slug={slug} year={thisYear} month={thisMonth} />
    </CreateMonthDialog>
  );
  return (
    <div className={bare ? "grid grid-cols-1 gap-6" : "grid grid-cols-1 gap-6"}>
      {bare ? <div className="flex justify-end">{createMonth}</div> : <PageHeader context={groupName} title="Quản lý nhóm" actions={createMonth} />}

      <Card className={bare ? "border-border" : undefined}>
        <SectionTitle>Các tháng</SectionTitle>
        {months.length === 0 ? <p className="text-muted-foreground">Chưa có tháng nào. Bấm “Tạo tháng mới” ở trên cùng.</p> : null}
        <ul className="grid grid-cols-1 gap-4">
          {months.map((m) => (
            <li key={m.id} className="rounded-2xl border bg-background p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link href={`/g/${slug}/m/${m.year}-${String(m.month).padStart(2, "0")}`} className="inline-flex min-h-11 items-center font-heading text-lg font-bold underline-offset-4 hover:underline">
                  {monthTitle(m.year, m.month)}
                </Link>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">{m.status === "settled" ? "Đã khoá" : "Đang mở"}</span>
                  <FcForm action={setMonthLock} noSubmit>
                    <input type="hidden" name="monthId" value={m.id} />
                    <input type="hidden" name="status" value={m.status === "settled" ? "open" : "settled"} />
                    <SubmitButton variant="outline" size="sm" pendingLabel="Đang lưu…">{m.status === "settled" ? "Mở khoá" : "Khoá tháng"}</SubmitButton>
                  </FcForm>
                </div>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                giá sân mặc định {formatVND(m.courtFeeDefault)} · {SHORTFALL_LABEL[m.shortfallMode]}
              </p>
              <details className="mt-3">
                <summary className="min-h-11 w-fit cursor-pointer content-center rounded-md text-sm font-semibold text-primary">Sửa giá sân mặc định</summary>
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

      <Card className={bare ? "border-border" : undefined}>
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
