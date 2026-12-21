import { redirect } from "next/navigation";

import { Card } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { isAdmin } from "@/server/auth";
import { loginAdmin } from "@/server/actions/admin";

export const metadata = { title: "Đăng nhập admin" };

export default async function AdminLogin() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className="mx-auto max-w-md p-4 py-16">
      <Card>
        <h1 className="font-heading text-3xl font-bold">Đăng nhập admin</h1>
        <p className="mt-2 mb-6 text-sm text-muted-foreground">Admin tạo nhóm, thành viên, tháng và nhập file Excel.</p>
        <FcForm action={loginAdmin} submitLabel="Đăng nhập" pendingLabel="Đang đăng nhập…">
          <TextField name="email" label="Email" type="email" autoComplete="username" />
          <TextField name="password" label="Mật khẩu" type="password" autoComplete="current-password" />
        </FcForm>
      </Card>
    </div>
  );
}
