import Link from "next/link";

import { Button } from "@/components/ui/button";

export const metadata = { title: "Không tìm thấy trang" };

export default function NotFound() {
  return (
    <main className="mx-auto grid grid-cols-1 max-w-lg justify-items-start gap-3 px-4 py-16">
      <h1 className="text-3xl tracking-tight">Không tìm thấy trang</h1>
      <p className="text-muted-foreground">Đường dẫn sai, hoặc nhóm này đã bị xoá.</p>
      <Button asChild size="touch" className="mt-2">
        <Link href="/">Xem tất cả nhóm</Link>
      </Button>
    </main>
  );
}
