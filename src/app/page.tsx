import Link from "next/link";
import { Layers, Plus, ShieldCheck } from "lucide-react";

import { Card, SectionTitle } from "@/components/fc/card";
import { PageHeader } from "@/components/page-header";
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
            <Link href="/admin" className={`${sideItem} mt-1`}>
              <Plus aria-hidden />
              Tạo nhóm mới
            </Link>
          ) : null}
        </>
      }
      foot={
        <Link href={adminHref} className={sideItem}>
          <ShieldCheck aria-hidden />
          {adminLabel}
        </Link>
      }
      bar={
        <Link href={adminHref} className={barIcon} aria-label={adminLabel}>
          <ShieldCheck className="size-5" aria-hidden />
        </Link>
      }
    >
      <main className={`${siteMain} space-y-7`}>
        <PageHeader title="Chia tiền chơi chung, rõ ràng từng buổi" description="Chọn nhóm của bạn để xem các buổi chơi, tiền từng buổi và chi phí chung." />

        {groups.length === 0 ? (
          <Card>
            <p className="text-muted-foreground">Chưa có nhóm nào. Admin cần tạo nhóm trước.</p>
          </Card>
        ) : (
          <section id="groups" aria-labelledby="groups-heading" className="scroll-mt-6">
            <SectionTitle icon={Layers} aside={<p className="text-sm text-muted-foreground">{groups.length} nhóm</p>}>
              <span id="groups-heading">Các nhóm</span>
            </SectionTitle>
            <ul className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
              {list.map((summary) => (
                <li key={summary.group.id}>
                  <GroupCard summary={summary} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {admin && groups.length > 0 ? (
          <LedgerSummary total={recordedTotal} groups={groups.length} openMonths={list.reduce((s, x) => s + x.openMonths, 0)} />
        ) : null}
      </main>
    </SiteFrame>
  );
}
