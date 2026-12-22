import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Layers, LogOut, Plus, Settings } from "lucide-react";

import { AccentPicker } from "@/components/accent-picker";
import { Effect } from "@/components/animate-ui/primitives/effects/effect";
import { FcForm, TextField } from "@/components/fc/form";
import { PopupDialog } from "@/components/fc/popup-dialog";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { GroupManage } from "@/features/fc/group-manage";
import { GroupCard } from "@/features/home/group-card";
import { LedgerSummary } from "@/features/home/ledger-summary";
import { pageTitle } from "@/lib/fonts";
import { createGroup, logoutAdmin } from "@/server/actions/admin";
import { isAdmin } from "@/server/auth";
import { listGroups, listMembers, listMonths, summarizeGroups } from "@/server/data";

export const metadata = { title: "Quản trị" };

const sideItem =
  "flex min-h-12 w-full items-center gap-3 rounded-full px-4 text-muted-foreground transition-colors hover:bg-card hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

export default async function AdminHome() {
  if (!(await isAdmin())) redirect("/admin/login");
  const groups = await listGroups();
  const summaries = await summarizeGroups(groups, () => true);
  const rows = await Promise.all(
    groups.map(async (g) => ({
      summary: summaries.get(g.id)!,
      members: await listMembers(g.id),
      months: await listMonths(g.id),
    })),
  );
  const recordedTotal = rows.reduce((sum, r) => sum + (r.summary.totalCost ?? 0), 0);
  const openMonths = rows.reduce((sum, r) => sum + r.summary.openMonths, 0);

  const createGroupDialog = (
    // Keyed by the group count: after a group is created the popup remounts closed
    <PopupDialog
      key={groups.length}
      title="Tạo nhóm mới"
      icon={<Layers />}
      description="Tên nhóm, mã nhóm và mã host."
      className="sm:w-[min(94vw,640px)]"
      trigger={
        <Button size="lg">
          <Plus aria-hidden />
          Tạo nhóm mới
        </Button>
      }
    >
      <div className="grid grid-cols-1 gap-6">
        <FcForm action={createGroup} submitLabel="Tạo nhóm">
          <TextField name="name" label="Tên nhóm" placeholder="Ví dụ: Cầu lông thứ 2-4-6" />
          <TextField name="slug" label="Đường dẫn (tuỳ chọn)" hint="Để trống sẽ lấy từ tên nhóm." />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField name="pin" label="Mã nhóm (6 số)" inputMode="numeric" maxLength={6} hint="Mọi thành viên nhập để vào nhóm." />
            <TextField name="hostPin" label="Mã host (6 số)" inputMode="numeric" maxLength={6} hint="Giao cho người phụ trách." />
          </div>
        </FcForm>
      </div>
    </PopupDialog>
  );

  return (
    <div className="flex flex-1">
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col overflow-y-auto px-6 py-8 lg:flex">
        <Link href="/" className="self-start rounded-full px-4 text-2xl font-medium tracking-tight focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          Fair Court
        </Link>
        <Link href="/" className="mt-6 inline-flex min-h-11 items-center gap-3 self-start rounded-full px-4 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          <ArrowLeft className="size-5 shrink-0" aria-hidden />
          Trang chủ
        </Link>

        <div className="mt-auto space-y-1 pt-8">
          <AccentPicker withLabel className="min-h-12 rounded-full px-4 text-base" />
          <ThemeToggle withLabel className="min-h-12 rounded-full px-4 text-base" />
          <form action={logoutAdmin}>
            <button type="submit" className={sideItem}>
              <LogOut className="size-5 shrink-0" aria-hidden />
              Đăng xuất admin
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pr-6">
        <header className="flex h-16 items-center justify-between gap-4 px-4 md:px-8 lg:hidden">
          <Link href="/" className="text-xl font-medium tracking-tight">Fair Court</Link>
          <div className="-mr-3 flex items-center">
            <AccentPicker />
            <ThemeToggle />
            <form action={logoutAdmin}>
              <button type="submit" className="inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none" aria-label="Đăng xuất admin">
                <LogOut className="size-5" aria-hidden />
              </button>
            </form>
          </div>
        </header>

        <main className="@container min-w-0 flex-1 space-y-10 px-4 py-6 md:px-8 lg:px-4 lg:py-10">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <h1 className={pageTitle}>Quản trị</h1>
              <p className="text-sm text-muted-foreground">Tạo nhóm, khoá tháng và đổi mã của mọi nhóm.</p>
            </div>
            {createGroupDialog}
          </header>

          {groups.length === 0 ? (
            <p className="rounded-3xl bg-card px-4 py-10 text-center text-muted-foreground">
              Chưa có nhóm nào. Bấm “Tạo nhóm mới” để bắt đầu.
            </p>
          ) : (
            <section aria-labelledby="groups-heading" className="space-y-5">
              <div className="space-y-1">
                <h2 id="groups-heading" className="text-xl tracking-tight">Các nhóm</h2>
                <p className="text-sm text-muted-foreground">{groups.length} nhóm</p>
              </div>
              <ul className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
                {rows.map(({ summary, members, months }, index) => (
                  <li key={summary.group.id}>
                    <Effect inView slide={{ offset: 32 }} delay={(index % 3) * 90} className="h-full">
                      <GroupCard
                        summary={summary}
                        actions={
                          <>
                            <PopupDialog
                              title={summary.group.name}
                              icon={<Settings />}
                              description="Các tháng, khoá tháng, giá sân mặc định và mã của nhóm."
                              className="sm:w-[min(94vw,760px)]"
                              trigger={
                                <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/90 px-5 text-sm font-medium text-[#17191C] transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/40 focus-visible:outline-none">
                                  <Settings className="size-4" aria-hidden />
                                  Quản lý
                                </button>
                              }
                            >
                              <GroupManage bare slug={summary.group.slug} members={members} months={months} />
                            </PopupDialog>
                            <Link
                              href={`/g/${summary.group.slug}`}
                              className="inline-flex min-h-11 items-center rounded-full bg-white/15 px-5 text-sm font-medium text-white transition-colors hover:bg-white/25 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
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
            <LedgerSummary total={recordedTotal} groups={groups.length} openMonths={openMonths} />
          ) : null}
        </main>
      </div>
    </div>
  );
}
