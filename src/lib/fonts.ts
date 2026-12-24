import { Noto_Sans } from "next/font/google";

/**
 * The one typeface, at its full width. Weight alone sets the voices (see fc-display, fc-title, fc-numeral in globals.css).
 * Full Vietnamese marks, digits of one width.
 */
export const bodyFont = Noto_Sans({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
  variable: "--font-sans",
});

/** Class for a page title (h1). The line height leaves room for stacked Vietnamese marks. */
export const pageTitle = "fc-display text-[1.5rem] leading-[1.3] wrap-anywhere text-balance sm:text-[1.875rem]";
