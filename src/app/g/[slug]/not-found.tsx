import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

/** A month, session or expense that does not exist (any more), inside a group. */
export default function GroupNotFound() {
  return (
    <div className="grid justify-items-start gap-3 rounded-3xl bg-card p-6 shadow-card sm:p-8">
      <h1 className="fc-display text-2xl">Không tìm thấy trang</h1>
      <p className="text-muted-foreground">Tháng, buổi hoặc khoản chi này không có hoặc đã bị xoá.</p>
      <Button asChild size="touch" className="mt-2">
        <Link href="/">
          Xem tất cả nhóm
          <ArrowRight aria-hidden />
        </Link>
      </Button>
    </div>
  );
}
