import { Plus, ReceiptText } from "lucide-react";

import { ExpenseForm } from "@/components/fc/expense-form";
import { PopupDialog } from "@/components/fc/popup-dialog";
import { Button } from "@/components/ui/button";

type Props = {
  slug: string;
  ym: string;
  members: { id: string; name: string; active: boolean }[];
  sessions: { id: string; playDate: string; timeLabel: string | null; courtName: string | null; status: string }[];
  /** The session this expense belongs to (preselected) */
  sessionId: string;
  purchasedOn: string;
};

/** "+ Thêm chi" on a session page: the form opens in a popup and the page stays where it is. */
export function AddExpenseDialog({ slug, ym, members, sessions, sessionId, purchasedOn }: Props) {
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
        sessions={sessions}
        canDelete={false}
        defaults={{ purchasedOn, title: "", category: "cau", quantity: 1, unitPrice: 0, payerMemberId: "", sessionId }}
      />
    </PopupDialog>
  );
}
