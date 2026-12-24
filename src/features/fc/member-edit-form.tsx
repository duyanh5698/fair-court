"use client";

import { useRouter } from "next/navigation";

import { FcForm, FormActions, SelectField, SwitchField, TextField } from "@/components/fc/form";
import { GenderPicker } from "@/components/fc/gender-picker";
import { QR_BUSY, QrField } from "@/components/fc/qr-field";
import { ConfirmSubmitButton, SubmitButton } from "@/components/form-parts";
import type { ActionState } from "@/lib/action-state";
import { memberChanges, type MemberDetails } from "@/lib/member-changes";
import { removeQr, saveBankAccount, updateMember, uploadQr } from "@/server/actions/group";

export type MemberEditProps = {
  slug: string;
  member: MemberDetails & { id: string };
  qr: { host: boolean; payer: boolean };
  bankOptions: { value: string; label: string }[];
};

const QR_KINDS = [
  { kind: "host", label: "QR nhận phí (host)" },
  { kind: "payer", label: "QR hoàn trả (người đã ứng tiền)" },
] as const;

/** Everything about a member in one form with one save: who they are, where their money goes, their two QR pictures. */
export function MemberEditForm({ slug, member, qr, bankOptions }: MemberEditProps) {
  const router = useRouter();

  /** Sends only what changed, one part after the other, and stops at the first one the server refuses. */
  async function save(_: ActionState, form: FormData): Promise<ActionState> {
    const field = (name: string) => String(form.get(name) ?? "").trim();
    const pictures = QR_KINDS.map(({ kind }) => ({ kind, image: field(`qr_${kind}`) })).filter((p) => p.image);
    if (pictures.some((p) => p.image === QR_BUSY)) return { error: "Ảnh QR đang được xử lý. Thử lại sau giây lát." };

    const changed = memberChanges(member, field);
    const part = (values: Record<string, string>) => {
      const data = new FormData();
      for (const [name, value] of Object.entries({ slug, memberId: member.id, ...values })) data.set(name, value);
      return data;
    };
    const pick = (...names: string[]) => part(Object.fromEntries(names.map((name) => [name, field(name)])));
    const jobs = [
      ...(changed.info ? [() => updateMember(undefined, pick("name", "gender", "active"))] : []),
      ...(changed.bank ? [() => saveBankAccount(slug, undefined, pick("bankCode", "bankAccount", "bankHolder"))] : []),
      ...pictures.map((p) => () => uploadQr(slug, undefined, part(p))),
    ];

    let last: ActionState = { success: "Không có gì thay đổi." };
    for (const [i, job] of jobs.entries()) {
      last = await job();
      if (!last?.success) {
        // The parts before this one are saved: show them behind the popup
        if (i > 0) router.refresh();
        return last;
      }
    }
    return jobs.length > 1 ? { success: "Đã lưu thành viên." } : last;
  }

  return (
    <>
      <FcForm action={save} noSubmit closePopup>
        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2 md:grid-cols-[minmax(0,1fr)_11rem_9rem]">
          <div className="sm:max-md:col-span-2">
            <TextField required name="name" label="Họ và tên" defaultValue={member.name} />
          </div>
          <GenderPicker defaultValue={member.gender} />
          <SwitchField name="active" label="Tình trạng" on="Đang chơi" off="Đã nghỉ" defaultOn={member.active} />
        </div>
        <fieldset className="min-w-0 border-t pt-5">
          <legend className="sr-only">Tài khoản nhận tiền</legend>
          <h3 aria-hidden className="mb-4 font-bold">Tài khoản nhận tiền</h3>
          <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            <SelectField name="bankCode" label="Ngân hàng" options={bankOptions} defaultValue={member.bankCode ?? ""} placeholder="Chọn ngân hàng" />
            <TextField name="bankAccount" label="Số tài khoản" defaultValue={member.bankAccount ?? ""} inputMode="numeric" />
            <div className="sm:col-span-2">
              <TextField name="bankHolder" label="Tên chủ tài khoản" defaultValue={member.bankHolder ?? ""} />
            </div>
            {QR_KINDS.map(({ kind, label }) => (
              <QrField
                key={kind}
                name={`qr_${kind}`}
                label={label}
                hasImage={qr[kind]}
                remove={
                  qr[kind] ? (
                    <ConfirmSubmitButton form={`qr-remove-${kind}`} size="sm" confirmLabel="Xoá hẳn?" className="h-9 rounded-md px-3">
                      Xoá
                    </ConfirmSubmitButton>
                  ) : null
                }
              />
            ))}
          </div>
        </fieldset>
        <FormActions sticky>
          <SubmitButton>Lưu thành viên</SubmitButton>
        </FormActions>
      </FcForm>
      {/* Forms cannot sit inside one another: these belong to the "Xoá" buttons above and only show when the server refuses */}
      {QR_KINDS.map(({ kind }) =>
        qr[kind] ? <FcForm key={kind} id={`qr-remove-${kind}`} action={removeQr.bind(null, slug, member.id, kind)} noSubmit className="mt-9 not-has-[[role=alert]]:hidden" /> : null,
      )}
    </>
  );
}
