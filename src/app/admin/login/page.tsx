import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { Door } from "@/components/fc/door";
import { SiteFrame } from "@/components/site-frame";
import { AdminLoginForm } from "@/features/admin/login-form";
import { sideItem } from "@/lib/side";
import { isAdmin } from "@/server/auth";

export const metadata = { title: "Đăng nhập admin" };

export default async function AdminLogin() {
  if (await isAdmin()) redirect("/admin");
  return (
    <SiteFrame
      nav={
        <Link href="/" className={sideItem}>
          <ChevronLeft aria-hidden />
          Trang chủ
        </Link>
      }
    >
      <main className="@container flex flex-1 flex-col px-4 py-6 md:px-8 lg:pt-24 lg:pb-10">
        <Door title="Đăng nhập admin">
          <AdminLoginForm />
        </Door>
      </main>
    </SiteFrame>
  );
}
