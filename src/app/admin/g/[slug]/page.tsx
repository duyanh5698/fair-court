import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { Card, SectionTitle } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { FormSelect } from "@/components/form-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isAdmin } from "@/server/auth";
import { createMonth, importLegacyMonth, setMonthLock, updateGroupPins, updateMonthSettings } from "@/server/actions/admin";
import { findGroupBySlug, listMembers, listMonths } from "@/server/data";
import { FEE_MODE_LABEL, SHORTFALL_LABEL } from "@/lib/fc-format";
import { monthTitle, ymLabel } from "@/lib/form";

export const metadata = { title: "Quản trị nhóm" };

export default async function AdminGroup({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(await isAdmin())) redirect("/admin/login");
  const group = await findGroupBySlug(slug);
  if (!group) notFound();
  const [members, months] = await Promise.all([listMembers(group.id), listMonths(group.id)]);
  const now = new Date();
  const hostOptions = [{ value: "", label: "Chưa chọn" }, ...members.map((x) => ({ value: x.id, label: x.name }))];
  const modeOptions = [
    { value: "fixed", label: FEE_MODE_LABEL.fixed },
    { value: "actual", label: FEE_MODE_LABEL.actual },
  ];
  const shortfallOptions = [
    { value: "host", label: SHORTFALL_LABEL.host },
    { value: "split", label: SHORTFALL_LABEL.split },
    { value: "none", label: SHORTFALL_LABEL.none },
  ];

  return (
    <div className="mx-auto grid max-w-4xl gap-6 px-4 py-8">
      <div>
        <Link href="/admin" className="text-sm text-muted-foreground underline-offset-4 hover:underline">← Quản trị</Link>
        <h1 className="font-heading text-3xl font-bold">{group.name}</h1>
        <p className="text-sm text-muted-foreground">
          <Link href={`/g/${slug}`} className="underline underline-offset-4">Mở nhóm</Link> · {members.length} thành viên · {months.length} tháng
        </p>
      </div>

      <Card>
        <SectionTitle>Tháng</SectionTitle>
        {months.length === 0 ? <p className="text-muted-foreground">Chưa có tháng nào.</p> : null}
        <ul className="grid gap-4">
          {months.map((m) => (
            <li key={m.id} className="rounded-2xl border bg-background p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link href={`/g/${slug}/m/${ymLabel(m.year, m.month)}`} className="font-heading text-lg font-bold underline-offset-4 hover:underline">
                  {monthTitle(m.year, m.month)}
                </Link>
                <span className="text-sm text-muted-foreground">{m.status === "settled" ? "Đã khoá" : "Đang mở"}</span>
              </div>
              <FcForm action={updateMonthSettings} submitLabel="Lưu cài đặt tháng" className="mt-4">
                <input type="hidden" name="monthId" value={m.id} />
                <div className="grid gap-3 sm:grid-cols-3">
                  <TextField name="maleFee" label="Phí nam" defaultValue={String(m.maleFee)} />
                  <TextField name="femaleFee" label="Phí nữ" defaultValue={String(m.femaleFee)} />
                  <TextField name="courtFee" label="Giá sân mặc định" defaultValue={String(m.courtFeeDefault)} />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="grid gap-1.5">
                    <span className="text-sm font-semibold">Cách tính</span>
                    <FormSelect id="feeMode" name="feeMode" defaultValue={m.feeMode} options={modeOptions} />
                  </div>
                  <div className="grid gap-1.5">
                    <span className="text-sm font-semibold">Phần thiếu của quỹ</span>
                    <FormSelect id="shortfallMode" name="shortfallMode" defaultValue={m.shortfallMode} options={shortfallOptions} />
                  </div>
                  <div className="grid gap-1.5">
                    <span className="text-sm font-semibold">Host tháng</span>
                    <FormSelect id="hostMemberId" name="hostMemberId" defaultValue={m.hostMemberId ?? ""} options={hostOptions} />
                  </div>
                </div>
              </FcForm>
              <div className="mt-3">
                <FcForm action={setMonthLock} noSubmit>
                  <input type="hidden" name="monthId" value={m.id} />
                  <input type="hidden" name="status" value={m.status === "settled" ? "open" : "settled"} />
                  <Button type="submit" variant="outline" size="sm">{m.status === "settled" ? "Mở khoá tháng" : "Khoá tháng"}</Button>
                </FcForm>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6 grid gap-4 border-t pt-6">
          <SectionTitle>Tạo tháng mới</SectionTitle>
          <FcForm action={createMonth} submitLabel="Tạo tháng">
            <input type="hidden" name="slug" value={slug} />
            <div className="grid gap-3 sm:grid-cols-3">
              <TextField name="year" label="Năm" defaultValue={String(now.getFullYear())} inputMode="numeric" />
              <TextField name="month" label="Tháng" defaultValue={String(now.getMonth() + 1)} inputMode="numeric" />
              <TextField name="courtFee" label="Giá sân mặc định" defaultValue="120k" />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <TextField name="maleFee" label="Phí nam" defaultValue="40k" />
              <TextField name="femaleFee" label="Phí nữ" defaultValue="30k" />
              <div className="grid gap-1.5">
                <span className="text-sm font-semibold">Cách tính</span>
                <FormSelect id="feeMode" name="feeMode" defaultValue="fixed" options={modeOptions} />
              </div>
            </div>
          </FcForm>
        </div>
      </Card>

      <Card>
        <SectionTitle>Nhập file Excel của một tháng</SectionTitle>
        <p className="mb-4 text-sm text-muted-foreground">
          Dùng file theo mẫu chi-phi-cau-long (sheet “Thang 7-2026”). File không có host và người chi: điền sau trong từng buổi và khoản chi.
        </p>
        <FcForm action={importLegacyMonth} submitLabel="Nhập file">
          <input type="hidden" name="slug" value={slug} />
          <div className="grid gap-1.5">
            <label htmlFor="file" className="text-sm font-semibold">File .xlsx</label>
            <Input id="file" name="file" type="file" accept=".xlsx" />
          </div>
        </FcForm>
      </Card>

      <Card>
        <SectionTitle>Đổi mã nhóm và mã host</SectionTitle>
        <FcForm action={updateGroupPins} submitLabel="Đổi mã">
          <input type="hidden" name="slug" value={slug} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="pin" label="Mã nhóm mới (để trống nếu giữ)" inputMode="numeric" maxLength={6} />
            <TextField name="hostPin" label="Mã host mới (để trống nếu giữ)" inputMode="numeric" maxLength={6} />
          </div>
        </FcForm>
      </Card>

      <Card>
        <SectionTitle>Thành viên</SectionTitle>
        <p className="text-sm text-muted-foreground">
          Thêm, sửa tên, giới tính và đánh dấu đã nghỉ ở <Link href={`/g/${slug}/members`} className="underline">trang Thành viên</Link>.
        </p>
      </Card>
    </div>
  );
}
