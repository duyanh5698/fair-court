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
      <div className="grid gap-6 @3xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card>
          <SectionTitle>Tạo nhóm mới</SectionTitle>
          <FcForm action={createGroup} submitLabel="Tạo nhóm">
            <TextField name="name" label="Tên nhóm" placeholder="Ví dụ: Cầu lông thứ 2-4-6" />
            <TextField name="slug" label="Đường dẫn (tuỳ chọn)" hint="Để trống sẽ lấy từ tên nhóm." />
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField name="maleFee" label="Phí nam mỗi buổi" defaultValue="40k" />
              <TextField name="femaleFee" label="Phí nữ mỗi buổi" defaultValue="30k" />
              <TextField name="courtFee" label="Giá sân mặc định" defaultValue="120k" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="pin" label="Mã nhóm (6 số)" inputMode="numeric" maxLength={6} hint="Mọi thành viên nhập để vào nhóm." />
              <TextField name="hostPin" label="Mã host (6 số)" inputMode="numeric" maxLength={6} hint="Người được giao làm host. Có quyền thêm thành viên và quản lý tháng." />
            </div>
            <div className="grid gap-1.5">
              <span className="text-sm font-semibold">Màu nhóm</span>
              <FormSelect id="accent" name="accent" defaultValue="green" options={ACCENTS.map((a) => ({ value: a.id, label: a.label }))} />
            </div>
          </FcForm>
        </Card>
        <section className="flex flex-col gap-4 rounded-[26px] bg-inverse p-6 text-inverse-foreground">
          <h2 className="text-xl font-semibold">Trước khi tạo</h2>
          <ol className="grid list-decimal gap-3 pl-5 text-sm text-white/85">
            <li>Đặt mã nhóm để mọi người vào được, và mã host để giao cho người phụ trách.</li>
            <li>Sau khi tạo, vào nhóm để thêm thành viên, hoặc giao mã host cho host để họ tự thêm.</li>
            <li>Tạo tháng mới trong trang quản lý nhóm, rồi thêm buổi chơi.</li>
          </ol>
          <p className="mt-auto text-xs text-white/65">Mã host không nên gửi chung vào nhóm chat. Chỉ đưa cho người được giao.</p>
        </section>
      </div>
    </div>
  );
}
