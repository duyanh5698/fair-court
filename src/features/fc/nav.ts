import { CalendarDays, CalendarRange, History, Layers, LayoutDashboard, Receipt, Users, type LucideIcon } from "lucide-react";

export type NavItem = { label: string; href: string; icon: LucideIcon; match: (pathname: string) => boolean };

/** Month in the URL, e.g. /g/<slug>/m/2026-07 → "2026-07" */
export function monthFromPath(pathname: string): string | null {
  return pathname.match(/^\/g\/[^/]+\/m\/(\d{4}-\d{2})/)?.[1] ?? null;
}

/** Group-level pages (list of months, members, log) */
export function groupNav(slug: string): NavItem[] {
  const base = `/g/${slug}`;
  return [
    { label: "Các tháng", href: base, icon: CalendarDays, match: (p) => p === base },
    { label: "Tổng các tháng", href: `${base}/tong-quan`, icon: Layers, match: (p) => p.startsWith(`${base}/tong-quan`) },
    { label: "Thành viên", href: `${base}/members`, icon: Users, match: (p) => p.startsWith(`${base}/members`) },
    { label: "Nhật ký", href: `${base}/log`, icon: History, match: (p) => p.startsWith(`${base}/log`) },
  ];
}

/** Pages inside one month */
export function monthNav(slug: string, ym: string): NavItem[] {
  const base = `/g/${slug}/m/${ym}`;
  return [
    { label: "Tổng quan", href: base, icon: LayoutDashboard, match: (p) => p === base },
    { label: "Buổi chơi", href: `${base}/sessions`, icon: CalendarDays, match: (p) => p.startsWith(`${base}/sessions`) || p.startsWith(`${base}/s/`) },
    { label: "Tiền từng buổi", href: `${base}/days`, icon: CalendarRange, match: (p) => p.startsWith(`${base}/days`) },
    { label: "Chi phí", href: `${base}/expenses`, icon: Receipt, match: (p) => p.startsWith(`${base}/expenses`) },
  ];
}

/** Pages that already have their own submit button hide the "ghi khoản" shortcut */
export function isOnExpenseForm(pathname: string): boolean {
  return /\/expenses\/(new|[0-9a-f-]{36})$/.test(pathname);
}
