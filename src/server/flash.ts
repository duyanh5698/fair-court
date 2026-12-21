import "server-only";

import { cookies } from "next/headers";

import { FLASH_COOKIE } from "@/lib/flash";

/** Call right before redirect(): the next page shows the message as a toast. */
export async function flash(message: string) {
  (await cookies()).set(FLASH_COOKIE, message, { path: "/", maxAge: 60, sameSite: "lax" });
}
