import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

export const metadata = { title: "Không tìm thấy trang" };

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg px-4 py-16">
      <div className="grid grid-cols-1 justify-items-start gap-3 rounded-3xl bg-card p-6 shadow-card sm:p-8">
        <h1 className="fc-display text-2xl">Không tìm thấy trang</h1>
        <p className="text-muted-foreground">Đường dẫn sai, hoặc nhóm này đã bị xoá.</p>
        <Button asChild size="touch" className="mt-2">
          <Link href="/">
            Xem tất cả nhóm
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
    </main>
  );
}
