import { Be_Vietnam_Pro, Noto_Sans } from "next/font/google";

/** UI font (MASTER.md §3): Noto Sans with Vietnamese subset */
export const bodyFont = Noto_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-sans",
});

/** Page titles (h1): Be Vietnam Pro */
export const headingFont = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  display: "swap",
  variable: "--font-display",
});

/** Class for a page title (h1); pair it with font-bold */
export const pageTitleFont = headingFont.className;
