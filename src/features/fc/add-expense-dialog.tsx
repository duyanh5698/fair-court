"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { ExpenseForm } from "@/components/fc/expense-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type Props = {
  slug: string;
  ym: string;
  members: { id: string; name: string; active: boolean }[];
  sessions: { id: string; playDate: string; courtName: string | null; status: string }[];
  /** The session this expense belongs to (preselected) */
  sessionId: string;
  purchasedOn: string;
};

/** "+ Thêm chi" on a session page: the form opens in a popup and the page stays where it is. */
export function AddExpenseDialog({ slug, ym, members, sessions, sessionId, purchasedOn }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="secondary">
          <Plus className="size-4" aria-hidden />
          Thêm chi
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Thêm khoản chi cho buổi này</DialogTitle>
        </DialogHeader>
        <ExpenseForm
          slug={slug}
          ym={ym}
          members={members}
          sessions={sessions}
          canDelete={false}
          onSaved={() => setOpen(false)}
          defaults={{ purchasedOn, title: "", category: "cau", quantity: 1, unitPrice: 0, payerMemberId: "", sessionId }}
        />
      </DialogContent>
    </Dialog>
  );
}
