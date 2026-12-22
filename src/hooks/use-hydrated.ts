"use client";

import { useSyncExternalStore } from "react";

const noStore = () => () => {};

/** False on the server and in the first paint of its HTML, true from then on. */
export function useHydrated(): boolean {
  return useSyncExternalStore(noStore, () => true, () => false);
}
