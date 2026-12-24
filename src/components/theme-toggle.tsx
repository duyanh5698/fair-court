"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { roundKey } from "@/lib/side";
import { cn } from "@/lib/utils";

type Props = {
  /** A line of a menu, with words */
  withLabel?: boolean;
  /** A round white key, as in a frame's header */
  round?: boolean;
  className?: string;
};

/**
 * Light/dark switch. Icons and text swap with the `dark:` variant rather than
 * resolvedTheme, so the server HTML already matches and nothing flickers.
 */
export function ThemeToggle({ withLabel = false, round = false, className }: Props) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label={withLabel ? undefined : "Đổi giao diện sáng hoặc tối"}
      className={cn(
        round
          ? roundKey
          : "inline-flex min-h-11 items-center justify-center gap-3 rounded-full text-muted-foreground transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        withLabel ? "w-full justify-start px-3 text-left text-sm" : round ? null : "size-11",
        className,
      )}
    >
      <Moon className="size-5 shrink-0 dark:hidden" aria-hidden />
      <Sun className="hidden size-5 shrink-0 dark:block" aria-hidden />
      {withLabel && (
        <>
          <span className="text-foreground dark:hidden">Giao diện tối</span>
          <span className="hidden text-foreground dark:inline">Giao diện sáng</span>
        </>
      )}
    </button>
  );
}
