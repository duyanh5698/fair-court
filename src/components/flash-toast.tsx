"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { FLASH_COOKIE } from "@/lib/flash";
import { notifySuccess } from "@/lib/notify";

/** Shows a message a server action left before redirecting (see src/server/flash.ts). */
export function FlashToast() {
  const pathname = usePathname();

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
  }, [pathname]);

  return null;
}
