import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, LogOut, Plus, Settings } from "lucide-react";

import { AccentPicker } from "@/components/accent-picker";
import { Effect } from "@/components/animate-ui/primitives/effects/effect";
import { AnimatedMoney } from "@/components/animated-money";
import { FcForm, TextField } from "@/components/fc/form";
import { PopupDialog } from "@/components/fc/popup-dialog";
import { FormSelect } from "@/components/form-select";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { GroupManage } from "@/features/fc/group-manage";
import { GroupCard } from "@/features/home/group-card";
import { ACCENTS } from "@/lib/accents";
import { pageTitleFont } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import { createGroup, logoutAdmin } from "@/server/actions/admin";
import { isAdmin } from "@/server/auth";
import { listGroups, listMembers, listMonths, summarizeGroups } from "@/server/data";

export const metadata = { title: "Quản trị" };

const sideItem =
  "flex min-h-12 w-full items-center gap-3 rounded-[14px] px-4 font-semibold text-muted-foreground transition-colors hover:bg-panel hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

export default async function AdminHome() {
  if (!(await isAdmin())) redirect("/admin/login");
  const groups = await listGroups();
  const summaries = await summarizeGroups(groups);
  const rows = await Promise.all(
    groups.map(async (g) => ({
      summary: summaries.get(g.id)!,
      members: await listMembers(g.id),
      months: await listMonths(g.id),
    })),
  );
  const recordedTotal = rows.reduce((sum, r) => sum + r.summary.totalCost, 0);
  const openMonths = rows.reduce((sum, r) => sum + r.summary.openMonths, 0);

  const createGroupDialog = (
    // Keyed by the group count: after a group is created the popup remounts closed
    <PopupDialog
      key={groups.length}
      title="Tạo nhóm mới"
      description="Tên nhóm, mã nhóm, mã host và màu nhóm."
      className="w-[min(94vw,640px)]"
      trigger={
        <Button size="lg">
          <Plus aria-hidden />
          Tạo nhóm mới
        </Button>
      }
    >
      <div className="grid gap-6">
        <FcForm action={createGroup} submitLabel="Tạo nhóm">
          <TextField name="name" label="Tên nhóm" placeholder="Ví dụ: Cầu lông thứ 2-4-6" />
          <TextField name="slug" label="Đường dẫn (tuỳ chọn)" hint="Để trống sẽ lấy từ tên nhóm." />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="pin" label="Mã nhóm (6 số)" inputMode="numeric" maxLength={6} hint="Mọi thành viên nhập để vào nhóm." />
            <TextField name="hostPin" label="Mã host (6 số)" inputMode="numeric" maxLength={6} hint="Giao cho người phụ trách." />
          </div>
          <div className="grid gap-1.5">
            <span className="text-sm font-semibold">Màu nhóm</span>
            <FormSelect id="accent" name="accent" defaultValue="green" options={ACCENTS.map((a) => ({ value: a.id, label: a.label }))} />
          </div>
        </FcForm>
      </div>
    </PopupDialog>
  );

  return (
    <div className="flex flex-1">
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col overflow-y-auto px-6 py-8 lg:flex">
        <Link href="/" className="px-2 font-heading text-2xl font-bold">
          Fair Court
        </Link>
        <Link href="/" className="mt-6 inline-flex items-center gap-1.5 px-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden />
          Trang chủ
        </Link>

        <div className="mt-auto space-y-1 pt-8">
          <AccentPicker withLabel className="min-h-12 rounded-[14px] px-4 text-base font-semibold" />
          <ThemeToggle withLabel className="min-h-12 rounded-[14px] px-4 text-base font-semibold" />
          <form action={logoutAdmin}>
            <button type="submit" className={sideItem}>
              <LogOut className="size-6 shrink-0" aria-hidden />
              Đăng xuất admin
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:py-4 lg:pr-4">
        <header className="flex h-16 items-center justify-between gap-4 border-b px-4 md:px-8 lg:hidden">
          <Link href="/" className="font-heading text-xl font-bold">Fair Court</Link>
          <div className="-mr-3 flex items-center">
            <AccentPicker />
            <ThemeToggle />
            <form action={logoutAdmin}>
              <button type="submit" className="inline-flex size-11 items-center justify-center rounded-full hover:bg-panel" aria-label="Đăng xuất admin">
                <LogOut className="size-5" aria-hidden />
              </button>
            </form>
          </div>
        </header>

        <main className="@container min-w-0 flex-1 space-y-12 bg-panel px-4 py-8 md:px-8 lg:rounded-[44px] lg:px-10 lg:py-10">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <h1 className={cn(pageTitleFont, "text-3xl font-bold tracking-tight md:text-4xl")}>Quản trị</h1>
              <p className="font-semibold text-muted-foreground">Tạo nhóm, khoá tháng và đổi mã của mọi nhóm.</p>
            </div>
            {createGroupDialog}
          </header>

          {groups.length === 0 ? (
            <p className="rounded-3xl border border-dashed px-4 py-10 text-center text-muted-foreground">
              Chưa có nhóm nào. Bấm “Tạo nhóm mới” để bắt đầu.
            </p>
          ) : (
            <section aria-labelledby="groups-heading" className="space-y-5">
              <div className="space-y-1">
                <h2 id="groups-heading" className="text-xl font-semibold">Các nhóm</h2>
                <p className="text-sm font-medium text-muted-foreground">{groups.length} nhóm</p>
              </div>
              <ul className="grid grid-cols-1 gap-6 @2xl:grid-cols-2 @5xl:grid-cols-3">
                {rows.map(({ summary, members, months }, index) => (
                  <li key={summary.group.id}>
                    <Effect inView fade slide={{ offset: 32 }} delay={(index % 3) * 90} className="h-full">
                      <GroupCard
                        summary={summary}
                        actions={
                          <>
                            <PopupDialog
                              title={summary.group.name}
                              description="Các tháng, khoá tháng, giá sân mặc định và mã của nhóm."
                              className="w-[min(94vw,760px)]"
                              trigger={
                                <button type="button" className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white/90 px-4 text-sm font-semibold text-[#0B5C41] hover:bg-white">
                                  <Settings className="size-4" aria-hidden />
                                  Quản lý
                                </button>
                              }
                            >
                              <GroupManage bare slug={summary.group.slug} groupName={summary.group.name} members={members} months={months} />
                            </PopupDialog>
                            <Link
                              href={`/g/${summary.group.slug}`}
                              className="inline-flex min-h-10 items-center rounded-full border border-white/60 px-4 text-sm font-semibold text-white hover:bg-white/15"
                            >
                              Mở nhóm
                            </Link>
                          </>
                        }
                      />
                    </Effect>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {groups.length > 0 ? (
            <section aria-labelledby="ledger-heading" className="flex flex-col gap-6 rounded-[26px] bg-inverse p-6 text-inverse-foreground md:p-7">
              <div className="flex items-baseline justify-between gap-3">
                <h2 id="ledger-heading" className="text-xl font-semibold">Sổ chung</h2>
                <span className="text-sm text-white/70">Mọi nhóm</span>
              </div>
              <dl className="grid grid-cols-1 gap-6 @2xl:grid-cols-3">
                <div>
                  <dt className="text-sm text-white/70">Tổng chi đã ghi</dt>
                  <dd className="text-3xl font-bold tracking-tight"><AnimatedMoney amount={recordedTotal} /></dd>
                </div>
                <div>
                  <dt className="text-sm text-white/70">Nhóm</dt>
                  <dd className="text-2xl font-bold tabular">{groups.length}</dd>
                </div>
                <div>
                  <dt className="text-sm text-white/70">Tháng đang mở</dt>
                  <dd className="text-2xl font-bold tabular">{openMonths}</dd>
                </div>
              </dl>
            </section>
          ) : null}
        </main>
      </div>
    </div>
  );
}
