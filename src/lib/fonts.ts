import { Bricolage_Grotesque } from "next/font/google";

/**
 * The one typeface. Its width axis sets the voices (see fc-display, fc-title, fc-numeral in globals.css):
 * narrow and heavy for titles and amounts, full width for reading. Full Vietnamese marks, digits of one width.
 */
export const bodyFont = Bricolage_Grotesque({
  subsets: ["latin", "vietnamese"],
  axes: ["opsz", "wdth"],
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
  variable: "--font-sans",
});

/** Class for a page title (h1). The line height leaves room for stacked Vietnamese marks. */
export const pageTitle = "fc-display text-[1.75rem] leading-[1.18] wrap-anywhere text-balance sm:text-[2.25rem]";
