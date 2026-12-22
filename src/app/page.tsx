import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

import { AccentPicker } from "@/components/accent-picker";
import { Effect } from "@/components/animate-ui/primitives/effects/effect";
import { AnimatedMoney } from "@/components/animated-money";
import { ThemeToggle } from "@/components/theme-toggle";
import { pageTitleFont } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import { HomeNav } from "@/features/home/home-nav";
import { GroupCard } from "@/features/home/group-card";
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
        <Link href="/" className="px-2 font-heading text-2xl font-bold">
          Fair Court
        </Link>
        <HomeNav sections={["groups"]} />

        {admin ? (
          <Link
            href="/admin"
            className="group relative mt-8 block shrink-0 overflow-hidden rounded-3xl bg-brand-mint p-6 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <span aria-hidden className="absolute -top-28 -left-24 size-80 rounded-full bg-white/35 dark:bg-white/5" />
            <span className="relative block text-xl font-bold">
              <span className="text-[#C2410C] dark:text-orange">Tạo</span> nhóm mới
            </span>
            <span className="relative mt-2 block text-sm font-semibold text-foreground/75">
              Đặt mã nhóm và mã host, rồi gửi link cho mọi người.
            </span>
            <span className="relative mt-6 flex min-h-12 w-full items-center justify-between gap-2 rounded-full bg-orange py-1.5 pr-1.5 pl-5 font-semibold whitespace-nowrap text-orange-foreground">
              Tạo ngay
              <span className="flex size-9 items-center justify-center rounded-full bg-white/40 transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="size-5" aria-hidden />
              </span>
            </span>
          </Link>
        ) : null}

        <div className="mt-auto space-y-1 pt-8">
          <AccentPicker withLabel className="min-h-12 rounded-lg px-4 text-base font-semibold" />
          <ThemeToggle withLabel className="min-h-12 rounded-lg px-4 text-base font-semibold" />
          <Link
            href={admin ? "/admin" : "/admin/login"}
            className="flex min-h-12 items-center gap-3 rounded-lg px-4 font-semibold text-muted-foreground transition-colors hover:bg-panel hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ShieldCheck className="size-6 shrink-0" aria-hidden />
            {admin ? "Quản trị" : "Đăng nhập admin"}
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:py-4 lg:pr-4">
        <header className="flex h-16 items-center justify-between gap-4 border-b px-4 md:px-8 lg:hidden">
          <span className="font-heading text-xl font-bold">Fair Court</span>
          <div className="-mr-3 flex items-center">
            <AccentPicker />
            <ThemeToggle />
            <Link href={admin ? "/admin" : "/admin/login"} className="inline-flex size-11 items-center justify-center rounded-full hover:bg-panel" aria-label={admin ? "Quản trị" : "Đăng nhập admin"}>
              <ShieldCheck className="size-5" aria-hidden />
            </Link>
          </div>
        </header>

        <main className="@container min-w-0 flex-1 space-y-12 bg-panel px-4 py-8 md:px-8 lg:rounded-4xl lg:px-10 lg:py-10">
          <header className="space-y-2">
            <h1 className={cn(pageTitleFont, "text-3xl font-bold tracking-tight text-balance md:text-4xl")}>
              Chia tiền chơi chung, rõ ràng từng buổi
            </h1>
            <p className="font-semibold text-muted-foreground">Chọn nhóm của bạn để xem các buổi chơi, tiền từng buổi và chi phí chung.</p>
          </header>

          {groups.length === 0 ? (
            <p className="rounded-3xl border border-dashed px-4 py-10 text-center text-muted-foreground">
              Chưa có nhóm nào. Admin cần tạo nhóm trước.
            </p>
          ) : (
            <section id="groups" aria-labelledby="groups-heading" className="scroll-mt-6 space-y-5">
              <div className="space-y-1">
                <h2 id="groups-heading" className="text-xl font-semibold">
                  Các nhóm
                </h2>
                <p className="text-sm font-medium text-muted-foreground">{groups.length} nhóm</p>
              </div>
              <ul className="grid grid-cols-1 gap-6 @2xl:grid-cols-2 @5xl:grid-cols-3">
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
            <section aria-labelledby="ledger-heading" className="flex flex-col gap-6 rounded-3xl bg-inverse p-6 text-inverse-foreground md:p-7">
              <div className="flex items-baseline justify-between gap-3">
                <h2 id="ledger-heading" className="text-xl font-semibold">
                  Sổ chung
                </h2>
                <span className="text-sm text-white/70">Mọi nhóm</span>
              </div>
              <dl className="grid grid-cols-1 gap-6 @2xl:grid-cols-3">
                <div>
                  <dt className="text-sm text-white/70">Tổng chi đã ghi</dt>
                  <dd className="text-3xl font-bold tracking-tight">
                    <AnimatedMoney amount={recordedTotal} />
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-white/70">Nhóm</dt>
                  <dd className="text-2xl font-bold tabular">{groups.length}</dd>
                </div>
                <div>
                  <dt className="text-sm text-white/70">Tháng đang mở</dt>
                  <dd className="text-2xl font-bold tabular">{list.reduce((s, x) => s + x.openMonths, 0)}</dd>
                </div>
              </dl>
            </section>
          ) : null}
        </main>
      </div>
    </div>
  );
}
