import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

import { AccentPicker } from "@/components/accent-picker";
import { Effect } from "@/components/animate-ui/primitives/effects/effect";
import { ThemeToggle } from "@/components/theme-toggle";
import { pageTitle } from "@/lib/fonts";
import { HomeNav } from "@/features/home/home-nav";
import { GroupCard } from "@/features/home/group-card";
import { LedgerSummary } from "@/features/home/ledger-summary";
import { hasGroupPass, isAdmin } from "@/server/auth";
import { listGroups, summarizeGroups } from "@/server/data";

export const metadata = { title: "Fair Court" };

export default async function HomePage() {
  const admin = await isAdmin();
  const groups = await listGroups();
  const summaries = await summarizeGroups(groups, (group) => admin || hasGroupPass(group.id, group.pinHash));
  const list = groups.map((g) => summaries.get(g.id)!);
  const recordedTotal = list.reduce((sum, s) => sum + (s.totalCost ?? 0), 0);

  return (
    <div className="flex flex-1">
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col overflow-y-auto px-6 py-8 lg:flex">
        <Link href="/" className="self-start rounded-full px-4 text-2xl font-medium tracking-tight focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          Fair Court
        </Link>
        <HomeNav sections={["groups"]} />

        {admin ? (
          <Link
            href="/admin"
            className="group mt-8 block shrink-0 rounded-3xl bg-card p-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <span className="block px-4 pt-3 text-lg tracking-tight">Tạo nhóm mới</span>
            <span className="mt-1 block px-4 text-sm text-muted-foreground">Đặt mã nhóm và mã host, rồi gửi link cho mọi người.</span>
            <span className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-tile font-medium shadow-card transition-colors group-hover:text-primary">
              Tạo ngay
              <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
          </Link>
        ) : null}

        <div className="mt-auto space-y-1 pt-8">
          <AccentPicker withLabel className="min-h-12 rounded-full px-4 text-base" />
          <ThemeToggle withLabel className="min-h-12 rounded-full px-4 text-base" />
          <Link
            href={admin ? "/admin" : "/admin/login"}
            className="flex min-h-12 items-center gap-3 rounded-full px-4 text-muted-foreground transition-colors hover:bg-card hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ShieldCheck className="size-5 shrink-0" aria-hidden />
            {admin ? "Quản trị" : "Đăng nhập admin"}
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pr-6">
        <header className="flex h-16 items-center justify-between gap-4 px-4 md:px-8 lg:hidden">
          <span className="text-xl font-medium tracking-tight">Fair Court</span>
          <div className="-mr-3 flex items-center">
            <AccentPicker />
            <ThemeToggle />
            <Link href={admin ? "/admin" : "/admin/login"} className="inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none" aria-label={admin ? "Quản trị" : "Đăng nhập admin"}>
              <ShieldCheck className="size-5" aria-hidden />
            </Link>
          </div>
        </header>

        <main className="@container min-w-0 flex-1 space-y-10 px-4 py-6 md:px-8 lg:px-4 lg:py-10">
          <header className="space-y-2">
            <h1 className={pageTitle}>
              Chia tiền chơi chung, rõ ràng từng buổi
            </h1>
            <p className="text-muted-foreground">Chọn nhóm của bạn để xem các buổi chơi, tiền từng buổi và chi phí chung.</p>
          </header>

          {groups.length === 0 ? (
            <p className="rounded-3xl bg-card px-4 py-10 text-center text-muted-foreground">
              Chưa có nhóm nào. Admin cần tạo nhóm trước.
            </p>
          ) : (
            <section id="groups" aria-labelledby="groups-heading" className="scroll-mt-6 space-y-5">
              <div className="space-y-1">
                <h2 id="groups-heading" className="text-xl tracking-tight">
                  Các nhóm
                </h2>
                <p className="text-sm text-muted-foreground">{groups.length} nhóm</p>
              </div>
              <ul className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
                {list.map((summary, index) => (
                  <li key={summary.group.id}>
                    <Effect inView slide={{ offset: 32 }} delay={(index % 3) * 90} className="h-full">
                      <GroupCard summary={summary} />
                    </Effect>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {admin && groups.length > 0 ? (
            <LedgerSummary total={recordedTotal} groups={groups.length} openMonths={list.reduce((s, x) => s + x.openMonths, 0)} />
          ) : null}
        </main>
      </div>
    </div>
  );
}
