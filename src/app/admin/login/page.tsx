import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { AccentPicker } from "@/components/accent-picker";
import { ThemeToggle } from "@/components/theme-toggle";
import { AdminLoginForm } from "@/features/admin/login-form";
import { pageTitleFont } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import { isAdmin } from "@/server/auth";

export const metadata = { title: "Đăng nhập admin" };

export default async function AdminLogin() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col overflow-y-auto px-6 py-8 lg:flex">
        <Link href="/" className="px-2 font-heading text-2xl font-bold">
          Fair Court
        </Link>
        <Link href="/" className="mt-6 inline-flex items-center gap-1.5 px-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden />
          Trang chủ
        </Link>
        <div className="mt-auto space-y-1 pt-8">
          <AccentPicker withLabel className="min-h-12 rounded-[14px] px-4 text-base font-semibold" />
          <ThemeToggle withLabel className="min-h-12 rounded-[14px] px-4 text-base font-semibold" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:py-4 lg:pr-4">
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b px-4 md:px-8 lg:hidden">
          <Link href="/" className="font-heading text-xl font-bold">Fair Court</Link>
          <div className="-mr-3 flex items-center">
            <AccentPicker />
            <ThemeToggle />
          </div>
        </header>

        <main className="@container flex flex-1 flex-col bg-panel px-4 py-8 md:px-8 lg:rounded-[44px] lg:px-10 lg:py-10">
          <div className="m-auto grid w-full max-w-md overflow-hidden rounded-[32px] border bg-card @3xl:max-w-4xl @3xl:grid-cols-2">
            <div className="relative h-36 overflow-hidden bg-brand-mint text-brand-deep @3xl:h-auto @3xl:min-h-[520px]">
              <CourtLines />
            </div>
            <div className="flex flex-col justify-center p-6 @md:p-8 @3xl:p-12">
              <h1 className={cn(pageTitleFont, "mb-8 text-3xl font-bold tracking-tight")}>Đăng nhập admin</h1>
              <AdminLoginForm />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

/** A badminton court seen from above (6.1 m × 13.4 m, drawn to scale), tilted so it runs off the panel. */
function CourtLines() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 610 1340"
      className="absolute top-1/2 left-1/2 w-[72%] -translate-x-1/2 -translate-y-1/2 rotate-[24deg] @3xl:w-[88%]"
      fill="none"
      stroke="currentColor"
      strokeWidth="7"
    >
      <rect x="4" y="4" width="602" height="1332" className="fill-white/40 dark:fill-white/5" />
      {/* Singles side lines, long service lines, short service lines, centre lines */}
      <path d="M46 4V1336M564 4V1336M4 76H606M4 1264H606M4 472H606M4 868H606M305 4V472M305 868V1336" />
      {/* Net */}
      <path d="M-24 670H634" strokeWidth="14" strokeDasharray="14 8" />
    </svg>
  );
}
