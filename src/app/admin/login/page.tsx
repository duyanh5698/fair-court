import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { AccentPicker } from "@/components/accent-picker";
import { CourtLines } from "@/components/court-lines";
import { ThemeToggle } from "@/components/theme-toggle";
import { AdminLoginForm } from "@/features/admin/login-form";
import { pageTitle } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import { isAdmin } from "@/server/auth";

export const metadata = { title: "Đăng nhập admin" };

export default async function AdminLogin() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col overflow-y-auto px-6 py-8 lg:flex">
        <Link href="/" className="self-start rounded-full px-4 text-2xl font-medium tracking-tight focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          Fair Court
        </Link>
        <Link href="/" className="mt-6 inline-flex min-h-11 items-center gap-3 self-start rounded-full px-4 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          <ArrowLeft className="size-5 shrink-0" aria-hidden />
          Trang chủ
        </Link>
        <div className="mt-auto space-y-1 pt-8">
          <AccentPicker withLabel className="min-h-12 rounded-full px-4 text-base" />
          <ThemeToggle withLabel className="min-h-12 rounded-full px-4 text-base" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pr-6">
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 px-4 md:px-8 lg:hidden">
          <Link href="/" className="text-xl font-medium tracking-tight">Fair Court</Link>
          <div className="-mr-3 flex items-center">
            <AccentPicker />
            <ThemeToggle />
          </div>
        </header>

        <main className="@container flex flex-1 flex-col px-4 py-6 md:px-8 lg:px-4 lg:py-10">
          <div className="m-auto grid w-full max-w-md overflow-hidden rounded-4xl bg-card p-2 [--field:var(--muted)] @3xl:max-w-4xl @3xl:grid-cols-2">
            <div className="relative h-36 overflow-hidden rounded-3xl bg-brand-soft text-brand/35 @3xl:h-auto @3xl:min-h-[520px]">
              <CourtLines className="w-[72%] @3xl:w-[88%]" />
            </div>
            <div className="flex flex-col justify-center p-6 @md:p-8 @3xl:p-12">
              <h1 className={cn(pageTitle, "mb-8")}>Đăng nhập admin</h1>
              <AdminLoginForm />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
