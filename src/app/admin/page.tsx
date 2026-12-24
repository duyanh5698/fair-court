import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft, LogOut, Plus, Settings } from "lucide-react";

import { Card } from "@/components/fc/card";
import { FcForm, TextField } from "@/components/fc/form";
import { PopupDialog } from "@/components/fc/popup-dialog";
import { PageHeader } from "@/components/page-header";
import { SiteFrame, barIcon, siteMain } from "@/components/site-frame";
import { Button } from "@/components/ui/button";
import { GroupManage } from "@/features/fc/group-manage";
import { GroupCard } from "@/features/home/group-card";
import { LedgerSummary } from "@/features/home/ledger-summary";
import { sideItem } from "@/lib/side";
import { createGroup, logoutAdmin } from "@/server/actions/admin";
import { isAdmin } from "@/server/auth";
import { listGroups, listMembers, listMonths, summarizeGroups } from "@/server/data";

export const metadata = { title: "Quản trị" };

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
      description="Tên nhóm, mã nhóm và mã host."
      className="sm:w-[min(94vw,640px)]"
      trigger={
        <Button>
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
    <SiteFrame
      nav={
        <Link href="/" className={`${sideItem} mt-8`}>
          <ChevronLeft className="size-4.5 shrink-0" aria-hidden />
          Trang chủ
        </Link>
      }
      foot={
        <form action={logoutAdmin}>
          <button type="submit" className={sideItem}>
            <LogOut className="size-4.5 shrink-0" aria-hidden />
            Đăng xuất admin
          </button>
        </form>
      }
      bar={
        <form action={logoutAdmin}>
          <button type="submit" className={barIcon} aria-label="Đăng xuất admin">
            <LogOut className="size-5" aria-hidden />
          </button>
        </form>
      }
    >
      <main className={`${siteMain} space-y-8`}>
        <PageHeader title="Quản trị" description="Tạo nhóm, khoá tháng và đổi mã của mọi nhóm." actions={createGroupDialog} />

        {groups.length === 0 ? (
          <Card>
            <p className="text-muted-foreground">Chưa có nhóm nào. Bấm “Tạo nhóm mới” để bắt đầu.</p>
          </Card>
        ) : (
          <section aria-labelledby="groups-heading">
            <div className="mb-4 flex items-baseline gap-3">
              <h2 id="groups-heading" className="fc-title text-lg">
                Các nhóm
              </h2>
              <p className="text-sm text-muted-foreground">{groups.length} nhóm</p>
            </div>
            <Card className="overflow-hidden p-0 sm:p-0">
              <ul className="grid grid-cols-1 divide-y">
                {rows.map(({ summary, members, months }) => (
                  <li key={summary.group.id}>
                    <GroupCard
                      summary={summary}
                      actions={
                        <>
                          <PopupDialog
                            title={summary.group.name}
                            description="Các tháng, khoá tháng, giá sân mặc định và mã của nhóm."
                            className="sm:w-[min(94vw,760px)]"
                            trigger={
                              <Button variant="outline" size="sm">
                                <Settings aria-hidden />
                                Quản lý
                              </Button>
                            }
                          >
                            <GroupManage bare slug={summary.group.slug} members={members} months={months} />
                          </PopupDialog>
                          <Button asChild variant="secondary" size="sm">
                            <Link href={`/g/${summary.group.slug}`}>Mở nhóm</Link>
                          </Button>
                        </>
                      }
                    />
                  </li>
                ))}
              </ul>
            </Card>
          </section>
        )}

        {groups.length > 0 ? <LedgerSummary total={recordedTotal} groups={groups.length} openMonths={openMonths} /> : null}
      </main>
    </SiteFrame>
  );
}
