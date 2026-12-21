import type { Metadata } from "next";
import "./globals.css";

import { ThemeProvider } from "@/components/theme-provider";
import { FlashToast } from "@/components/flash-toast";
import { Toaster } from "@/components/ui/sonner";
import { bodyFont, headingFont } from "@/lib/fonts";

export const metadata: Metadata = {
  title: { default: "Fair Court", template: "%s · Fair Court" },
  description: "Chia tiền chơi chung theo từng buổi và theo tháng",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning className={`${bodyFont.variable} ${headingFont.variable}`}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ThemeProvider>
          {children}
          <Toaster position="top-right" richColors />
          <FlashToast />
        </ThemeProvider>
      </body>
    </html>
  );
}
