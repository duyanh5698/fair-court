import { DateField, FcForm, SelectField, TextField } from "@/components/fc/form";
import { ConfirmSubmitButton } from "@/components/form-parts";
import { deleteExpense, saveExpense } from "@/server/actions/money";
import { CATEGORY_LABEL, sessionWhen } from "@/lib/fc-format";
import { formatVND } from "@/lib/money";

type Props = {
  slug: string;
  ym: string;
  members: { id: string; name: string; active: boolean }[];
  sessions: { id: string; playDate: string; timeLabel: string | null; courtName: string | null; status: string }[];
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

/** One form for both new and edited expenses (server validates everything). Inside a popup it closes the popup once saved. */
export function ExpenseForm({ slug, ym, members, sessions, defaults, canDelete }: Props) {
  const memberOptions = members.filter((m) => m.active || m.id === defaults.payerMemberId).map((m) => ({ value: m.id, label: m.name }));
  const sessionOptions = sessions
    .filter((s) => s.status !== "cancelled" || s.id === defaults.sessionId)
    .map((s) => ({ value: s.id, label: s.courtName ? `${sessionWhen(s)} · ${s.courtName}` : sessionWhen(s) }));
  return (
    <div className="grid grid-cols-1 gap-6">
      <FcForm action={saveExpense.bind(null, slug, ym)} closePopup submitLabel={defaults.id ? "Lưu khoản chi" : "Thêm khoản chi"} pendingLabel="Đang lưu…">
        {defaults.id ? <input type="hidden" name="id" value={defaults.id} /> : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="title" label="Khoản chi" defaultValue={defaults.title} placeholder="Ví dụ: Cầu Yonex" />
          <SelectField name="category" label="Loại" defaultValue={defaults.category} options={Object.entries(CATEGORY_LABEL).map(([value, label]) => ({ value, label }))} />
          <TextField name="unitPrice" label="Đơn giá" defaultValue={defaults.unitPrice ? String(defaults.unitPrice) : ""} placeholder="Ví dụ: 210k" />
          <TextField name="quantity" label="Số lượng" defaultValue={String(defaults.quantity)} inputMode="numeric" />
          <SelectField name="payerMemberId" label="Người đã ứng tiền" defaultValue={defaults.payerMemberId} options={memberOptions} placeholder="Chọn người" />
          <SelectField name="sessionId" label="Buổi chơi" defaultValue={defaults.sessionId} options={sessionOptions} placeholder="Chọn buổi" />
          <DateField name="purchasedOn" label="Ngày mua" defaultValue={defaults.purchasedOn} />
        </div>
      </FcForm>
      {defaults.id && canDelete ? (
        <FcForm action={deleteExpense.bind(null, slug, ym, defaults.id)} noSubmit>
          <div>
            <ConfirmSubmitButton confirmLabel={`Xoá hẳn ${formatVND(defaults.quantity * defaults.unitPrice)}?`}>Xoá khoản chi</ConfirmSubmitButton>
          </div>
        </FcForm>
      ) : null}
    </div>
  );
}
