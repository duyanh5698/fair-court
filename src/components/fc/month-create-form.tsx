import { FcForm, TextField } from "@/components/fc/form";
import { createMonth } from "@/server/actions/admin";

/** Creates a month of play. How each session is shared is chosen when the session is added. */
export function MonthCreateForm({ slug, year, month, submitLabel = "Tạo tháng này" }: { slug: string; year: number; month: number; submitLabel?: string }) {
  return (
    <FcForm action={createMonth} closePopup submitLabel={submitLabel} pendingLabel="Đang tạo…">
      <input type="hidden" name="slug" value={slug} />
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField name="month" label="Tháng" defaultValue={String(month)} inputMode="numeric" />
        <TextField name="year" label="Năm" defaultValue={String(year)} inputMode="numeric" />
        <div className="sm:col-span-2">
          <TextField name="courtFee" label="Giá sân mặc định" defaultValue="120k" hint="Mỗi buổi có thể đổi giá sân riêng." />
        </div>
      </div>
    </FcForm>
  );
}
