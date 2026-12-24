import { FcForm, SelectField, TextField } from "@/components/fc/form";
import { GenderPicker } from "@/components/fc/gender-picker";
import { PopupDialog } from "@/components/fc/popup-dialog";
import { QrUploader } from "@/components/fc/qr-uploader";
import { Button } from "@/components/ui/button";
import { removeQr, saveBankAccount, updateMember, uploadQr } from "@/server/actions/group";

type Props = {
  slug: string;
  member: {
    id: string;
    name: string;
    gender: string;
    active: boolean;
    bankCode: string | null;
    bankAccount: string | null;
    bankHolder: string | null;
  };
  qr: { host: boolean; payer: boolean };
  bankOptions: { value: string; label: string }[];
};

/** "Sửa" on a member: opens a popup with the member's details, bank account and QR codes. */
export function MemberEditDialog({ slug, member, qr, bankOptions }: Props) {
  return (
    <PopupDialog
      title={`Sửa ${member.name}`}
      description="Thông tin, tài khoản nhận tiền và mã QR của thành viên."
      trigger={
        <Button size="sm" variant="outline" aria-label={`Sửa ${member.name}`}>
          Sửa
        </Button>
      }
    >
      <div className="grid grid-cols-1 gap-8">
        <section className="grid grid-cols-1 gap-3">
          <h3 className="flex items-center gap-2.5 font-bold before:h-4 before:w-1 before:rounded-full before:bg-solid">Thông tin</h3>
          <FcForm action={updateMember} submitLabel="Lưu thông tin" keepValues>
            <input type="hidden" name="slug" value={slug} />
            <input type="hidden" name="memberId" value={member.id} />
            <TextField name="name" label="Họ và tên" defaultValue={member.name} />
            <GenderPicker defaultValue={member.gender} />
            <SelectField name="active" label="Tình trạng" defaultValue={member.active ? "1" : "0"} options={[{ value: "1", label: "Đang chơi" }, { value: "0", label: "Đã nghỉ" }]} />
          </FcForm>
        </section>

        <section className="grid grid-cols-1 gap-3">
          <h3 className="flex items-center gap-2.5 font-bold before:h-4 before:w-1 before:rounded-full before:bg-solid">Tài khoản nhận tiền (VietQR)</h3>
          <FcForm action={saveBankAccount.bind(null, slug)} submitLabel="Lưu tài khoản" keepValues>
            <input type="hidden" name="memberId" value={member.id} />
            <SelectField name="bankCode" label="Ngân hàng" options={bankOptions} defaultValue={member.bankCode ?? ""} placeholder="Chọn ngân hàng" />
            <TextField name="bankAccount" label="Số tài khoản" defaultValue={member.bankAccount ?? ""} inputMode="numeric" />
            <TextField name="bankHolder" label="Tên chủ tài khoản" defaultValue={member.bankHolder ?? ""} />
          </FcForm>
        </section>

        <section className="grid grid-cols-1 gap-3">
          <h3 className="flex items-center gap-2.5 font-bold before:h-4 before:w-1 before:rounded-full before:bg-solid">Mã QR</h3>
          <QrUploader title="QR nhận phí (host)" memberId={member.id} kind="host" action={uploadQr.bind(null, slug)} removeAction={removeQr.bind(null, slug, member.id, "host")} hasImage={qr.host} />
          <QrUploader title="QR hoàn trả (người đã ứng tiền)" memberId={member.id} kind="payer" action={uploadQr.bind(null, slug)} removeAction={removeQr.bind(null, slug, member.id, "payer")} hasImage={qr.payer} />
        </section>
      </div>
    </PopupDialog>
  );
}
