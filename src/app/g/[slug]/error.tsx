"use client";

import { ErrorState } from "@/components/error-state";

/** Keeps the group's navigation on screen while the page itself failed. */
export default function GroupError(props: { error: unknown; retry: () => void }) {
  return <ErrorState {...props} />;
}
