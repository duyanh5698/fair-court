import Link from "next/link";
import { Eye } from "lucide-react";

/** Shown in place of a form that only hosts can use. Says what to do, never redirects. */
export function HostNotice({ slug, what, closed }: { slug: string; what: string; closed?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-5 py-4">
      <div className="flex items-start gap-3">
        <Eye className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
        <p className="text-sm">
          {closed ? "Tháng đã khoá nên không sửa được. Host có thể mở lại ở Quản lý nhóm." : `Bạn đang chỉ xem. ${what} chỉ host mới làm được.`}
        </p>
      </div>
      {closed ? null : (
        <Link href={`/g/${slug}/host`} className="inline-flex min-h-10 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground">
          Vào chế độ host
        </Link>
      )}
    </div>
  );
}
