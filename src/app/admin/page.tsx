import Link from "next/link";
import { redirect } from "next/navigation";

import { Card, SectionTitle } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { FormSelect } from "@/components/form-select";
import { ACCENTS } from "@/lib/accents";
import { isAdmin } from "@/server/auth";
import { createGroup, logoutAdmin } from "@/server/actions/admin";
import { listGroups } from "@/server/data";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Quản trị" };

export default async function AdminHome() {
  if (!(await isAdmin())) redirect("/admin/login");
  const groups = await listGroups();
  return (
    <div className="mx-auto grid max-w-4xl gap-6 px-4 py-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-heading text-3xl font-bold">Quản trị</h1>
        <form action={logoutAdmin}>
          <Button variant="outline" size="sm" type="submit">Đăng xuất</Button>
        </form>
      </div>
      <Card>
        <SectionTitle>Nhóm</SectionTitle>
        {groups.length === 0 ? <p className="text-muted-foreground">Chưa có nhóm.</p> : (
          <ul className="grid gap-2">
            {groups.map((g) => (
              <li key={g.id}>
                <Link href={`/admin/g/${g.slug}`} className="flex justify-between rounded-2xl border bg-background p-4 hover:bg-brand-soft">
                  <span className="font-semibold">{g.name}</span>
                  <span className="text-sm text-primary">Quản lý →</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card>
        <SectionTitle>Tạo nhóm mới</SectionTitle>
        <FcForm action={createGroup} submitLabel="Tạo nhóm">
          <TextField name="name" label="Tên nhóm" placeholder="Ví dụ: Cầu lông Thứ 2-4-6" />
          <TextField name="slug" label="Đường dẫn (tuỳ chọn)" hint="Để trống sẽ lấy từ tên nhóm." />
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField name="maleFee" label="Phí nam mỗi buổi" defaultValue="40k" />
            <TextField name="femaleFee" label="Phí nữ mỗi buổi" defaultValue="30k" />
            <TextField name="courtFee" label="Giá sân mặc định" defaultValue="120k" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="pin" label="Mã nhóm (6 số)" inputMode="numeric" maxLength={6} hint="Mọi thành viên nhập để vào nhóm." />
            <TextField name="hostPin" label="Mã host (6 số)" inputMode="numeric" maxLength={6} hint="Chỉ người được giao làm host." />
          </div>
          <div className="grid gap-1.5">
            <span className="text-sm font-semibold">Màu nhóm</span>
            <FormSelect id="accent" name="accent" defaultValue="green" options={ACCENTS.map((a) => ({ value: a.id, label: a.label }))} />
          </div>
        </FcForm>
      </Card>
    </div>
  );
}
