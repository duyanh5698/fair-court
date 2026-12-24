import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { CourtMat } from "@/components/court-lines";
import { SiteFrame } from "@/components/site-frame";
import { AdminLoginForm } from "@/features/admin/login-form";
import { pageTitle } from "@/lib/fonts";
import { sideItem } from "@/lib/side";
import { cn } from "@/lib/utils";
import { isAdmin } from "@/server/auth";

export const metadata = { title: "Đăng nhập admin" };

export default async function AdminLogin() {
  if (await isAdmin()) redirect("/admin");
  return (
    <SiteFrame
      nav={
        <Link href="/" className={`${sideItem} mt-8`}>
          <ChevronLeft className="size-4.5 shrink-0" aria-hidden />
          Trang chủ
        </Link>
      }
    >
      <main className="@container flex flex-1 flex-col px-4 py-6 md:px-8 lg:px-6 lg:py-10">
        <div className="m-auto grid w-full max-w-md overflow-hidden rounded-3xl bg-card p-2 shadow-card @3xl:max-w-4xl @3xl:grid-cols-2">
          <CourtMat className="h-32 rounded-2xl @3xl:h-auto @3xl:min-h-[500px]" lines="w-[118%] @3xl:w-[205%] @3xl:rotate-90" />
          <div className="flex flex-col justify-center p-5 @md:p-8 @3xl:p-12">
            <h1 className={cn(pageTitle, "mb-7")}>Đăng nhập admin</h1>
            <AdminLoginForm />
          </div>
        </div>
      </main>
    </SiteFrame>
  );
}
