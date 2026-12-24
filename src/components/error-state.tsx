"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

/** Shown by error.tsx files when a page could not be loaded. */
export function ErrorState({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div role="alert" className="grid justify-items-start gap-3 rounded-3xl border border-dashed border-negative bg-card p-6 sm:p-8">
      <h1 className="fc-display text-2xl text-negative">Không tải được trang này</h1>
      <p className="text-muted-foreground">Kiểm tra kết nối mạng rồi thử lại.</p>
      <Button size="touch" className="mt-2" onClick={() => retry()}>
        Thử lại
      </Button>
    </div>
  );
}
