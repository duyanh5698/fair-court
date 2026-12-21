"use client";

import { useEffect } from "react";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";

const BAR_COLORS = { light: "#FFFFFF", dark: "#0E1412" } as const;

/**
 * Keeps the phone's status bar the same color as the page background. It owns its
 * meta tag, so Next's metadata (which would reset the color on navigation) stays out of it.
 */
function ThemeColorSync() {
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"][data-theme-sync]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      meta.dataset.themeSync = "";
      document.head.append(meta);
    }
    meta.content = BAR_COLORS[resolvedTheme === "dark" ? "dark" : "light"];
  }, [resolvedTheme]);
  return null;
}

/** Light by default; the reader's choice is remembered on their device. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
      <ThemeColorSync />
      {children}
    </NextThemesProvider>
  );
}
