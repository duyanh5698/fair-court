import type { Metadata } from "next";
import "./globals.css";

import { ThemeProvider } from "@/components/theme-provider";
import { MotionProvider } from "@/components/motion-provider";
import { FlashToast } from "@/components/flash-toast";
import { Toaster } from "@/components/ui/sonner";
import { ACCENT_STORAGE_KEY, ACCENTS } from "@/lib/accents";
import { bodyFont } from "@/lib/fonts";

const ACCENT_SCRIPT = `try{var a=localStorage.getItem(${JSON.stringify(ACCENT_STORAGE_KEY)});if(${JSON.stringify(ACCENTS.map((a) => a.id))}.includes(a))document.documentElement.dataset.accent=a}catch(e){}`;

export const metadata: Metadata = {
  title: { default: "Fair Court", template: "%s · Fair Court" },
  description: "Chia tiền chơi chung theo từng buổi và theo tháng",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning className={bodyFont.variable}>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        {/* The band of the interface colour across the top of every page */}
        <div aria-hidden className="fixed inset-x-0 top-0 z-40 h-(--band) bg-solid" />
        {/* The device's own accent, applied before the first paint */}
        <script dangerouslySetInnerHTML={{ __html: ACCENT_SCRIPT }} />
        <ThemeProvider>
          <MotionProvider>{children}</MotionProvider>
          <Toaster />
          <FlashToast />
        </ThemeProvider>
      </body>
    </html>
  );
}
