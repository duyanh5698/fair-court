import { Google_Sans_Flex } from "next/font/google";

/** The one typeface: round terminals (ROND), full Vietnamese marks and digits of one width for money columns */
export const bodyFont = Google_Sans_Flex({
  subsets: ["latin", "vietnamese"],
  axes: ["ROND"],
  display: "swap",
  // Next has no size data for this font, so name the fallback here
  adjustFontFallback: false,
  fallback: ["system-ui", "sans-serif"],
  variable: "--font-sans",
});

/** Class for a page title (h1): large and light, never bold */
export const pageTitle = "text-3xl leading-tight font-normal tracking-[-0.03em] wrap-anywhere text-balance sm:text-4xl";
