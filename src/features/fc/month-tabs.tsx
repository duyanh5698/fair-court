"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

import { monthNav } from "./nav";

/** Tabs for the pages inside one month. Same place and look on every month page and every screen size. */
export function MonthTabs({ slug, ym }: { slug: string; ym: string }) {
  const pathname = usePathname();
  const items = monthNav(slug, ym);
  return (
    <nav aria-label="Các trang của tháng" className="-mx-1 overflow-x-auto px-1">
      <ul className="flex min-w-max gap-2 pb-1">
        {items.map(({ label, href, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors",
                  active ? "bg-primary text-primary-foreground shadow-brand-glow" : "border bg-card text-muted-foreground hover:bg-panel hover:text-foreground",
                )}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
