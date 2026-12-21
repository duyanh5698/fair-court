import { DatePicker } from "@/components/date-picker";
import { FcForm, TextField } from "@/components/fc/form";
import { FormSelect } from "@/components/form-select";
import { ConfirmSubmitButton } from "@/components/form-parts";
import { deleteExpense, saveExpense } from "@/server/actions/money";
import { CATEGORY_LABEL, weekdayDate } from "@/lib/fc-format";
import { formatVND } from "@/lib/money";

type Props = {
  /** Called after a successful save (the add-expense popup closes itself with it) */
  onSaved?: () => void;
  slug: string;
  ym: string;
  members: { id: string; name: string; active: boolean }[];
  sessions: { id: string; playDate: string; status: string }[];
  defaults: {
    id?: string;
    purchasedOn: string;
    title: string;
    category: string;
    quantity: number;
    unitPrice: number;
    payerMemberId: string;
    sessionId: string;
  };
  canDelete: boolean;
};

/** One form for both new and edited expenses (server validates everything). */
export function ExpenseForm({ slug, ym, members, sessions, defaults, canDelete, onSaved }: Props) {
  const bound = saveExpense.bind(null, slug, ym);
  const save = onSaved
    ? async (state: Parameters<typeof bound>[0], formData: FormData) => {
        const result = await bound(state, formData);
        if (result?.success) onSaved();
        return result;
      }
    : bound;
  const memberOptions = members.filter((m) => m.active || m.id === defaults.payerMemberId).map((m) => ({ value: m.id, label: m.name }));
  const sessionOptions = [
    { value: "", label: "Cả tháng (chia theo lượt điểm danh)" },
    ...sessions
      .filter((s) => s.status !== "cancelled" || s.id === defaults.sessionId)
      .map((s) => ({ value: s.id, label: weekdayDate(s.playDate) })),
  ];
  return (
    <div className="grid gap-6">
      <FcForm action={save} submitLabel={defaults.id ? "Lưu khoản chi" : "Thêm khoản chi"} pendingLabel="Đang lưu…">
        {defaults.id ? <input type="hidden" name="id" value={defaults.id} /> : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <span className="text-sm font-semibold">Ngày mua</span>
            <DatePicker id="purchasedOn" name="purchasedOn" defaultValue={defaults.purchasedOn} />
          </div>
          <TextField name="title" label="Khoản chi" defaultValue={defaults.title} placeholder="Ví dụ: Cầu Yonex" />
          <div className="grid gap-1.5">
            <span className="text-sm font-semibold">Loại</span>
            <FormSelect id="category" name="category" defaultValue={defaults.category} options={Object.entries(CATEGORY_LABEL).map(([value, label]) => ({ value, label }))} />
          </div>
          <div className="grid gap-1.5">
            <span className="text-sm font-semibold">Gắn với</span>
            <FormSelect id="sessionId" name="sessionId" defaultValue={defaults.sessionId} options={sessionOptions} />
          </div>
          <TextField name="quantity" label="Số lượng" defaultValue={String(defaults.quantity)} inputMode="numeric" />
          <TextField name="unitPrice" label="Đơn giá" defaultValue={defaults.unitPrice ? String(defaults.unitPrice) : ""} placeholder="Ví dụ: 210k" />
          <div className="grid gap-1.5 sm:col-span-2">
            <span className="text-sm font-semibold">Người chi (người đã ứng tiền)</span>
            <FormSelect id="payerMemberId" name="payerMemberId" defaultValue={defaults.payerMemberId} options={memberOptions} placeholder="Chọn người chi" />
          </div>
        </div>
      </FcForm>
      {defaults.id && canDelete ? (
        <FcForm action={deleteExpense.bind(null, slug, ym, defaults.id)} noSubmit>
          <div>
            <ConfirmSubmitButton>Xoá khoản chi</ConfirmSubmitButton>
          </div>
        </FcForm>
      ) : null}
      <p className="text-xs text-muted-foreground">
        Thành tiền = số lượng × đơn giá. Ví dụ: {formatVND(2 * 210000)} cho 2 ống giá 210k.
      </p>
    </div>
  );
}
