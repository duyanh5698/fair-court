"use client";

import { useState } from "react";
import { Dialog as RadixDialog } from "radix-ui";
import { X } from "lucide-react";

import { FcForm, TextField } from "@/components/fc/form";
import { GenderPicker } from "@/components/fc/gender-picker";
import { QrUploader } from "@/components/fc/qr-uploader";
import { FormSelect } from "@/components/form-select";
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
  qr: { host: { hasImage: boolean; version: number }; payer: { hasImage: boolean; version: number } };
  bankOptions: { value: string; label: string }[];
};

/** "Sửa" on a member: opens a popup with the member's details, bank account and QR codes. */
export function MemberEditDialog({ slug, member, qr, bankOptions }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        Sửa
      </Button>
      <RadixDialog.Root open={open} onOpenChange={setOpen}>
        <RadixDialog.Portal>
          <RadixDialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
          <RadixDialog.Content className="fixed top-1/2 left-1/2 z-50 flex max-h-[90dvh] w-[min(94vw,480px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[26px] bg-card shadow-xl">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b px-6 py-4">
              <RadixDialog.Title className="font-heading text-xl font-bold">Sửa {member.name}</RadixDialog.Title>
              <RadixDialog.Close className="inline-flex size-10 items-center justify-center rounded-full border hover:bg-panel" aria-label="Đóng">
                <X className="size-5" aria-hidden />
              </RadixDialog.Close>
            </div>
            <RadixDialog.Description className="sr-only">Thông tin, tài khoản nhận tiền và mã QR của thành viên.</RadixDialog.Description>

            <div className="grid min-h-0 gap-6 overflow-y-auto p-6">
              <section className="grid gap-3">
                <p className="text-sm font-semibold">Thông tin</p>
                <FcForm action={updateMember} submitLabel="Lưu thông tin">
                  <input type="hidden" name="slug" value={slug} />
                  <input type="hidden" name="memberId" value={member.id} />
                  <TextField name="name" label="Họ và tên" defaultValue={member.name} />
                  <GenderPicker defaultValue={member.gender} />
                  <div className="grid gap-1.5">
                    <span className="text-sm font-semibold">Đang chơi</span>
                    <FormSelect id={`active-${member.id}`} name="active" defaultValue={member.active ? "1" : "0"} options={[{ value: "1", label: "Đang chơi" }, { value: "0", label: "Đã nghỉ" }]} />
                  </div>
                </FcForm>
              </section>

              <section className="grid gap-3 border-t pt-6">
                <p className="text-sm font-semibold">Tài khoản nhận tiền (VietQR)</p>
                <FcForm action={saveBankAccount.bind(null, slug)} submitLabel="Lưu tài khoản">
                  <input type="hidden" name="memberId" value={member.id} />
                  <FormSelect id={`bank-${member.id}`} name="bankCode" options={bankOptions} defaultValue={member.bankCode ?? ""} placeholder="Chọn ngân hàng" />
                  <TextField name="bankAccount" label="Số tài khoản" defaultValue={member.bankAccount ?? ""} inputMode="numeric" />
                  <TextField name="bankHolder" label="Tên chủ tài khoản" defaultValue={member.bankHolder ?? ""} />
                </FcForm>
              </section>

              <section className="grid gap-3 border-t pt-6">
                <p className="text-sm font-semibold">Mã QR</p>
                <QrUploader title="QR nhận phí (host)" memberId={member.id} kind="host" action={uploadQr.bind(null, slug)} removeAction={removeQr.bind(null, slug, member.id, "host")} hasImage={qr.host.hasImage} />
                <QrUploader title="QR hoàn trả (người đã ứng tiền)" memberId={member.id} kind="payer" action={uploadQr.bind(null, slug)} removeAction={removeQr.bind(null, slug, member.id, "payer")} hasImage={qr.payer.hasImage} />
              </section>
            </div>
          </RadixDialog.Content>
        </RadixDialog.Portal>
      </RadixDialog.Root>
    </>
  );
}
