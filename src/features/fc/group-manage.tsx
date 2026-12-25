import Link from "next/link";
import { CalendarDays, KeyRound } from "lucide-react";

import { MonthStatusBadge } from "@/components/fc/badge";
import { Card, SectionTitle } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { MonthCreateForm } from "@/components/fc/month-create-form";
import { RowList } from "@/components/fc/row-list";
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
  months,
  bare = false,
}: {
  slug: string;
  members: MemberRow[];
  months: MonthRow[];
  /** Inside a popup: no page heading, and plain sections instead of cards on a card */
  bare?: boolean;
}) {
  const [thisYear, thisMonth] = todayInVietnam().split("-").map(Number);
  const createMonth = (
    <CreateMonthDialog>
      <MonthCreateForm slug={slug} year={thisYear} month={thisMonth} />
    </CreateMonthDialog>
  );
  const Block = bare ? "section" : Card;
  return (
    <div className="grid grid-cols-1 gap-6">
      {bare ? null : <PageHeader title="Quản lý nhóm" actions={createMonth} />}

      <div className="grid grid-cols-1 items-start gap-6 @[80rem]:grid-cols-[minmax(0,1fr)_28rem]">
        <Block>
          <SectionTitle icon={CalendarDays} aside={bare ? createMonth : null}>Các tháng</SectionTitle>
          {months.length === 0 ? <p className="text-muted-foreground">Chưa có tháng nào. Bấm “Tạo tháng mới” ở trên cùng.</p> : null}
          <RowList>
            {months.map((m) => (
              <li key={m.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link href={`/g/${slug}/m/${m.year}-${String(m.month).padStart(2, "0")}`} className="fc-title inline-flex min-h-11 items-center rounded-sm text-lg text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                    {monthTitle(m.year, m.month)}
                  </Link>
                  <div className="flex items-center gap-3">
                    <MonthStatusBadge status={m.status} />
                    <FcForm action={setMonthLock} noSubmit>
                      <input type="hidden" name="monthId" value={m.id} />
                      <input type="hidden" name="status" value={m.status === "settled" ? "open" : "settled"} />
                      <SubmitButton variant="outline" size="sm" pendingLabel="Đang lưu…">{m.status === "settled" ? "Mở khoá" : "Khoá tháng"}</SubmitButton>
                    </FcForm>
                  </div>
                </div>
                <p className="mt-1 text-sm text-muted-foreground max-sm:mt-3">
                  Giá sân mặc định {formatVND(m.courtFeeDefault)}. {SHORTFALL_LABEL[m.shortfallMode]}.
                </p>
                <details>
                  <summary className="min-h-11 w-fit cursor-pointer content-center rounded-sm text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">Sửa giá sân mặc định</summary>
                  <div className="mt-2 mb-2">
                    <FcForm action={updateMonthSettings} submitLabel="Lưu cài đặt tháng">
                      <input type="hidden" name="monthId" value={m.id} />
                      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
                        <TextField required name="courtFee" label="Giá sân mặc định" defaultValue={String(m.courtFeeDefault)} />
                      </div>
                    </FcForm>
                  </div>
                </details>
              </li>
            ))}
          </RowList>
        </Block>

        <Block className={bare ? "pt-2" : undefined}>
          <SectionTitle icon={KeyRound}>Đổi mã nhóm và mã host</SectionTitle>
          <FcForm action={updateGroupPins} submitLabel="Đổi mã">
            <input type="hidden" name="slug" value={slug} />
            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2 @[80rem]:grid-cols-1">
              <TextField name="pin" label="Mã nhóm mới" hint="Để trống nếu giữ mã cũ." inputMode="numeric" maxLength={6} />
              <TextField name="hostPin" label="Mã host mới" hint="Để trống nếu giữ mã cũ." inputMode="numeric" maxLength={6} />
            </div>
          </FcForm>
        </Block>
      </div>
    </div>
  );
}
