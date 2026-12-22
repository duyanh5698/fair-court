"use client";

import { CalendarPlus, Plus } from "lucide-react";

import { PopupDialog } from "@/components/fc/popup-dialog";
import { Button } from "@/components/ui/button";

/** "+ Tạo tháng mới": a button that opens the month form in a popup. */
export function CreateMonthDialog({ children, label = "Tạo tháng mới" }: { children: React.ReactNode; label?: string }) {
  return (
    <PopupDialog
      title="Tạo tháng mới"
      icon={<CalendarPlus />}
      description="Chọn tháng và giá sân mặc định."
      trigger={
        <Button>
          <Plus className="size-4" aria-hidden />
          {label}
        </Button>
      }
    >
      {children}
    </PopupDialog>
  );
}
