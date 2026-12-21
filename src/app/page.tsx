import Link from "next/link";

import { Card, SectionTitle } from "@/components/fc/card";
import { isAdmin } from "@/server/auth";
import { listGroups } from "@/server/data";

export default async function Home() {
  const [groups, admin] = await Promise.all([listGroups(), isAdmin()]);
  return (
    <main className="mx-auto grid max-w-3xl gap-6 px-4 py-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">Fair Court</p>
          <h1 className="font-heading text-4xl font-bold">Chia tiền cầu lông</h1>
          <p className="mt-2 text-muted-foreground">Theo từng buổi chơi và theo tháng: ai có mặt, ai chi gì, ai cần chuyển cho ai.</p>
        </div>
        {admin ? (
          <Link href="/admin" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">Quản trị</Link>
        ) : (
          <Link href="/admin/login" className="text-sm text-muted-foreground underline-offset-4 hover:underline">Đăng nhập admin</Link>
        )}
      </div>
      <Card>
        <SectionTitle>Các nhóm</SectionTitle>
        {groups.length === 0 ? (
          <p className="text-muted-foreground">Chưa có nhóm nào.</p>
        ) : (
          <ul className="grid gap-3">
            {groups.map((g) => (
              <li key={g.id}>
                <Link href={`/g/${g.slug}`} className="flex items-center justify-between rounded-2xl border bg-background p-4 transition-colors hover:bg-brand-soft">
                  <span className="font-heading text-lg font-bold">{g.name}</span>
                  <span className="text-sm font-semibold text-primary">Vào nhóm →</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </main>
  );
}
