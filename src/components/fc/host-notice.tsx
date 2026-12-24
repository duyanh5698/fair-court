import Link from "next/link";
import { ArrowRight, Eye, Lock } from "lucide-react";

import { Notice } from "@/components/fc/notice";
import { Button } from "@/components/ui/button";

/** Shown in place of a form that only hosts can use. Says what to do, never redirects. */
export function HostNotice({ slug, what, closed }: { slug: string; what: string; closed?: boolean }) {
  return (
    <Notice
      icon={closed ? Lock : Eye}
      action={
        closed ? null : (
          <Button asChild variant="outline" size="sm">
            <Link href={`/g/${slug}/host`}>
              Vào chế độ host
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        )
      }
    >
      <p>{closed ? "Tháng đã khoá nên không sửa được. Host có thể mở lại ở Quản lý nhóm." : `Bạn đang chỉ xem. ${what} chỉ host mới làm được.`}</p>
    </Notice>
  );
}
