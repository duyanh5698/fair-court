import { Plus, ReceiptText } from "lucide-react";

import { ExpenseForm } from "@/components/fc/expense-form";
import { PopupDialog } from "@/components/fc/popup-dialog";
import { Button } from "@/components/ui/button";

type Props = {
  slug: string;
  ym: string;
  members: { id: string; name: string; active: boolean }[];
  /** The open session: the expense goes to it, on the day it was played */
  session: { id: string; playDate: string };
};

/** "+ Thêm chi" on a session page: the form opens in a popup and the page stays where it is. */
export function AddExpenseDialog({ slug, ym, members, session }: Props) {
  return (
    <PopupDialog
      title="Thêm khoản chi"
      icon={<ReceiptText />}
      className="sm:w-[min(94vw,600px)]"
      trigger={
        <Button size="sm" variant="secondary">
          <Plus className="size-4" aria-hidden />
          Thêm chi
        </Button>
      }
    >
      <ExpenseForm
        slug={slug}
        ym={ym}
        members={members}
        canDelete={false}
        defaults={{ purchasedOn: session.playDate, title: "", category: "cau", quantity: 1, unitPrice: 0, payerMemberId: "", sessionId: session.id }}
      />
    </PopupDialog>
  );
}
