import { PopupDialog } from "@/components/fc/popup-dialog";
import { Button } from "@/components/ui/button";
import { MemberEditForm, type MemberEditProps } from "@/features/fc/member-edit-form";

/** "Sửa" on a member: opens a popup with the member's details, bank account and QR codes. */
export function MemberEditDialog(props: MemberEditProps) {
  const title = `Sửa ${props.member.name}`;
  return (
    <PopupDialog
      title={title}
      description="Thông tin, tài khoản nhận tiền và mã QR của thành viên."
      className="sm:w-[min(94vw,760px)]"
      trigger={
        <Button size="sm" variant="outline" aria-label={title}>
          Sửa
        </Button>
      }
    >
      <MemberEditForm {...props} />
    </PopupDialog>
  );
}
