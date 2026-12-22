import { CalendarDays, CalendarRange, History, LayoutDashboard, Users, type LucideIcon } from "lucide-react";

export type NavItem = { label: string; href: string; icon: LucideIcon; match: (pathname: string) => boolean };

/** Group-level pages (list of months, members, log) */
export function groupNav(slug: string): NavItem[] {
  const base = `/g/${slug}`;
  return [
    { label: "Các tháng", href: base, icon: CalendarDays, match: (p) => p === base || p.startsWith(`${base}/m/`) || p.startsWith(`${base}/s/`) },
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
  ];
}
