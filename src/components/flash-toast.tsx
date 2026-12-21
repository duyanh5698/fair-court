"use client";

import { useEffect } from "react";

import { FLASH_COOKIE } from "@/lib/flash";
import { notifySuccess } from "@/lib/notify";

/**
 * Shows a message a server action left before redirecting (see src/server/flash.ts).
 * Checked after every render, not only when the path changes: leaving a page for the same
 * path (e.g. host mode off on the group home) must still show its message.
 */
export function FlashToast() {
  useEffect(() => {
    const entry = document.cookie.split("; ").find((c) => c.startsWith(`${FLASH_COOKIE}=`));
    if (!entry) return;
    document.cookie = `${FLASH_COOKIE}=; path=/; max-age=0`;
    const raw = entry.slice(FLASH_COOKIE.length + 1);
    let message = raw;
    try {
      message = decodeURIComponent(raw);
    } catch {}
    if (message) notifySuccess(message);
  });

  return null;
}
