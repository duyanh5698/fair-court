import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ChevronLeft, Layers, LogOut, Plus, Settings } from "lucide-react";

import { Status } from "@/components/fc/badge";
import { Card, SectionTitle } from "@/components/fc/card";
import { cardGrid } from "@/components/fc/stat-card";
import { FcForm, FormActions, TextField } from "@/components/fc/form";
import { SubmitButton } from "@/components/form-parts";
import { PopupDialog } from "@/components/fc/popup-dialog";
import { PageHeader } from "@/components/page-header";
import { SiteFrame, barIcon, siteMain } from "@/components/site-frame";
import { Button } from "@/components/ui/button";
import { GroupManage } from "@/features/fc/group-manage";
import { GroupRemoval } from "@/features/admin/group-removal";
import { GroupCard } from "@/features/home/group-card";
import { LedgerSummary } from "@/features/home/ledger-summary";
import { sideItem } from "@/lib/side";
import { createGroup, logoutAdmin } from "@/server/actions/admin";
import { isAdmin } from "@/server/auth";
import { listGroups, listMembers, listMonths, summarizeGroups } from "@/server/data";

export const metadata = { title: "Quản trị" };

export default async function AdminHome() {
  if (!(await isAdmin())) redirect("/admin/login");
  // Hidden groups go last
  const groups = (await listGroups()).sort((a, b) => Number(a.hidden) - Number(b.hidden));
  const hiddenCount = groups.filter((g) => g.hidden).length;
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
      <FcForm action={createGroup} noSubmit>
        <TextField required name="name" label="Tên nhóm" placeholder="Ví dụ: Cầu lông thứ 2-4-6" />
        <TextField name="slug" label="Đường dẫn" hint="Để trống sẽ lấy từ tên nhóm." />
        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
          <TextField required name="pin" label="Mã nhóm (6 số)" inputMode="numeric" maxLength={6} hint="Mọi thành viên nhập để vào nhóm." />
          <TextField required name="hostPin" label="Mã host (6 số)" inputMode="numeric" maxLength={6} hint="Giao cho người phụ trách." />
        </div>
        <FormActions sticky>
          <SubmitButton>Tạo nhóm</SubmitButton>
        </FormActions>
      </FcForm>
    </PopupDialog>
  );

  return (
    <SiteFrame
      nav={
        <Link href="/" className={sideItem}>
          <ChevronLeft aria-hidden />
          Trang chủ
        </Link>
      }
      foot={
        <form action={logoutAdmin}>
          <button type="submit" className={sideItem}>
            <LogOut aria-hidden />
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
      <main className={`${siteMain} space-y-7`}>
        <PageHeader title="Quản trị" tag={<Status tone="brand">Admin</Status>} description="Tạo nhóm, khoá tháng, đổi mã, ẩn và xoá nhóm." actions={createGroupDialog} />

        {groups.length === 0 ? (
          <Card>
            <p className="text-muted-foreground">Chưa có nhóm nào. Bấm “Tạo nhóm mới” để bắt đầu.</p>
          </Card>
        ) : (
          <section aria-labelledby="groups-heading">
            <SectionTitle icon={Layers} aside={<p className="text-sm text-muted-foreground">{groups.length} nhóm{hiddenCount ? `, ${hiddenCount} đang ẩn` : ""}</p>}>
              <span id="groups-heading">Các nhóm</span>
            </SectionTitle>
            <ul className={cardGrid}>
              {rows.map(({ summary, members, months }) => (
                <li key={summary.group.id}>
                  <GroupCard
                    summary={summary}
                    actions={
                      <>
                        <PopupDialog
                          title={summary.group.name}
                          description="Các tháng, khoá tháng, giá sân mặc định, mã của nhóm, ẩn và xoá nhóm."
                          className="sm:w-[min(94vw,760px)]"
                          trigger={
                            <Button variant="outline" size="sm">
                              <Settings aria-hidden />
                              Quản lý
                            </Button>
                          }
                        >
                          <div className="grid grid-cols-1 gap-8">
                            <GroupManage bare slug={summary.group.slug} members={members} months={months} />
                            <GroupRemoval slug={summary.group.slug} name={summary.group.name} hidden={summary.group.hidden} memberCount={members.length} monthCount={months.length} />
                          </div>
                        </PopupDialog>
                        <Button asChild size="sm">
                          <Link href={`/g/${summary.group.slug}`}>
                            Mở nhóm
                            <ArrowRight aria-hidden />
                          </Link>
                        </Button>
                      </>
                    }
                  />
                </li>
              ))}
            </ul>
          </section>
        )}

        {groups.length > 0 ? <LedgerSummary total={recordedTotal} groups={groups.length} openMonths={openMonths} /> : null}
      </main>
    </SiteFrame>
  );
}
