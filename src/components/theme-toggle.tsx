"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { cn } from "@/lib/utils";

/**
 * Light/dark switch. Icons and text swap with the `dark:` variant rather than
 * resolvedTheme, so the server HTML already matches and nothing flickers.
 */
export function ThemeToggle({ withLabel = false, className }: { withLabel?: boolean; className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label={withLabel ? undefined : "Đổi giao diện sáng hoặc tối"}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-3 rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        withLabel ? "w-full justify-start px-3 text-left text-sm hover:bg-foreground/5" : "size-11",
        className,
      )}
    >
      <Moon className="size-5 shrink-0 dark:hidden" aria-hidden />
      <Sun className="hidden size-5 shrink-0 dark:block" aria-hidden />
      {withLabel && (
        <>
          <span className="dark:hidden">Giao diện tối</span>
          <span className="hidden dark:inline">Giao diện sáng</span>
        </>
      )}
    </button>
  );
}
