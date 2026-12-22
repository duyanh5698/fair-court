"use client";

import { ErrorState } from "@/components/error-state";

export default function ErrorPage(props: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto max-w-lg px-4 py-16">
      <ErrorState {...props} />
    </main>
  );
}
