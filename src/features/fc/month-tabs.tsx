"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

import { monthNav } from "./nav";

/** Tabs for the pages inside one month, shown under the page title. Reads the month from the URL so the loading screen can show it too. */
export function MonthTabs() {
  const { slug, ym } = useParams<{ slug: string; ym: string }>();
  const pathname = usePathname();
  const items = monthNav(slug, ym);
  return (
    <nav aria-label="Các trang của tháng" className="-mx-1 overflow-x-auto px-1">
      <ul className="flex min-w-max gap-1.5 sm:gap-2">
        {items.map(({ label, href, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset sm:px-4",
                  active ? "bg-primary text-primary-foreground" : "border bg-card text-muted-foreground hover:bg-panel hover:text-foreground",
                )}
              >
                <Icon className="hidden size-4 sm:block" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
