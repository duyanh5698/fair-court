import Link from "next/link";
import { Plus, ShieldCheck } from "lucide-react";

import { CourtMat } from "@/components/court-lines";
import { Card } from "@/components/fc/card";
import { SiteFrame, barIcon, siteMain } from "@/components/site-frame";
import { HomeNav } from "@/features/home/home-nav";
import { GroupCard } from "@/features/home/group-card";
import { LedgerSummary } from "@/features/home/ledger-summary";
import { sideItem } from "@/lib/side";
import { hasGroupPass, isAdmin } from "@/server/auth";
import { listGroups, summarizeGroups } from "@/server/data";

export const metadata = { title: "Fair Court" };

export default async function HomePage() {
  const admin = await isAdmin();
  const groups = await listGroups();
  const summaries = await summarizeGroups(groups, (group) => admin || hasGroupPass(group.id, group.pinHash));
  const list = groups.map((g) => summaries.get(g.id)!);
  const recordedTotal = list.reduce((sum, s) => sum + (s.totalCost ?? 0), 0);
  const adminHref = admin ? "/admin" : "/admin/login";
  const adminLabel = admin ? "Quản trị" : "Đăng nhập admin";

  return (
    <SiteFrame
      nav={
        <>
          <HomeNav sections={["groups"]} />
          {admin ? (
            <Link href="/admin" className={`${sideItem} mt-0.5`}>
              <Plus className="size-4.5 shrink-0" aria-hidden />
              Tạo nhóm mới
            </Link>
          ) : null}
        </>
      }
      foot={
        <Link href={adminHref} className={sideItem}>
          <ShieldCheck className="size-4.5 shrink-0" aria-hidden />
          {adminLabel}
        </Link>
      }
      bar={
        <Link href={adminHref} className={barIcon} aria-label={adminLabel}>
          <ShieldCheck className="size-5" aria-hidden />
        </Link>
      }
    >
      <main className={`${siteMain} space-y-8`}>
        <CourtMat className="rounded-3xl px-6 pt-24 pb-7 sm:px-10 sm:pt-28 sm:pb-10" lines="left-auto right-[-18%] w-[118%] translate-x-0 [mask-image:linear-gradient(to_bottom,#000_20%,transparent_62%)] @2xl:right-[-6%] @2xl:w-[64%] @2xl:[mask-image:linear-gradient(to_right,transparent,#000_38%)]">
          <h1 className="fc-display max-w-[17ch] text-[2rem] leading-[1.12] text-balance sm:text-[2.75rem]">Chia tiền chơi chung, rõ ràng từng buổi</h1>
          <p className="mt-3 max-w-md">Chọn nhóm của bạn để xem các buổi chơi, tiền từng buổi và chi phí chung.</p>
        </CourtMat>

        {groups.length === 0 ? (
          <Card>
            <p className="text-muted-foreground">Chưa có nhóm nào. Admin cần tạo nhóm trước.</p>
          </Card>
        ) : (
          <section id="groups" aria-labelledby="groups-heading" className="scroll-mt-6">
            <div className="mb-4 flex items-baseline gap-3">
              <h2 id="groups-heading" className="fc-title text-lg">
                Các nhóm
              </h2>
              <p className="text-sm text-muted-foreground">{groups.length} nhóm</p>
            </div>
            <Card className="overflow-hidden p-0 sm:p-0">
              <ul className="grid grid-cols-1 divide-y">
                {list.map((summary) => (
                  <li key={summary.group.id}>
                    <GroupCard summary={summary} />
                  </li>
                ))}
              </ul>
            </Card>
          </section>
        )}

        {admin && groups.length > 0 ? (
          <LedgerSummary total={recordedTotal} groups={groups.length} openMonths={list.reduce((s, x) => s + x.openMonths, 0)} />
        ) : null}
      </main>
    </SiteFrame>
  );
}
