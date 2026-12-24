"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, LogIn, LogOut, Settings } from "lucide-react";
import { motion } from "motion/react";

import { Highlight, HighlightItem } from "@/components/animate-ui/primitives/effects/highlight";
import { Wordmark } from "@/components/brand-mark";
import { Badge } from "@/components/fc/badge";
import { sideHighlight, sideItem, sideLink, sideLinkIcon, sidePanel, sideRule } from "@/lib/side";
import { cn } from "@/lib/utils";
import { leaveHostMode } from "@/server/actions/group";

import { groupNav } from "./nav";

export type ShellViewer = { admin: boolean; hostPass: boolean };

/** What this device may do in the group, in one or two words */
export function RoleTag({ viewer }: { viewer: ShellViewer }) {
  if (viewer.admin) return <Badge tone="brand">Admin</Badge>;
  if (viewer.hostPass) return <Badge tone="brand">Chế độ host</Badge>;
  return <Badge>Chỉ xem</Badge>;
}

/** Desktop navigation (lg and up): a white panel, the group on a card of its own, the open page on a bar that slides. */
export function AppSidebar({ slug, groupName, viewer }: { slug: string; groupName: string; viewer: ShellViewer }) {
  const pathname = usePathname();
  const items = groupNav(slug);
  const activeHref = items.find((item) => item.match(pathname))?.href ?? null;

  return (
    <aside className={sidePanel}>
      <Link href="/" className="mx-5 self-start rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
        <Wordmark />
      </Link>

      <div className="mx-4 mt-7 rounded-xl bg-card px-4 pt-4 pb-1 text-center shadow-card">
        <p className="fc-title line-clamp-3 leading-snug wrap-anywhere" title={groupName}>
          {groupName}
        </p>
        <p className="mt-2 flex justify-center">
          <RoleTag viewer={viewer} />
        </p>
        <Link
          href="/"
          className="mt-3.5 flex min-h-10 items-center justify-center gap-1 border-t text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <ChevronLeft className="size-4 shrink-0" aria-hidden />
          Tất cả nhóm
        </Link>
      </div>

      <nav aria-label="Điều hướng nhóm" className="mt-5 shrink-0">
        {/* The panel stays put while the page scrolls, so the bar's place is counted from here, not from the page's top */}
        <motion.div layout layoutRoot>
        <Highlight controlledItems value={activeHref} className={sideHighlight}>
          <ul className="space-y-1">
            {items.map(({ label, href, icon: Icon, match }) => {
              const active = match(pathname);
              return (
                <HighlightItem key={href} as="li" value={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(sideLink, active ? "font-semibold text-accent-foreground" : "hover:text-primary")}
                  >
                    <span className={cn(sideLinkIcon, "transition-colors duration-300", active ? "text-solid-foreground" : "text-muted-foreground")}>
                      <Icon aria-hidden />
                    </span>
                    {label}
                  </Link>
                </HighlightItem>
              );
            })}
          </ul>
        </Highlight>
        </motion.div>
      </nav>

      <hr className={sideRule} />
      <ShellFooter slug={slug} viewer={viewer} itemClass={sideItem} />
      <p className="mt-auto px-6 pt-8 text-xs text-muted-foreground">© Fair Court</p>
    </aside>
  );
}

/** Phones and tablets: the group's pages on one floating bar at the bottom. */
export function AppBottomBar({ slug }: { slug: string }) {
  const pathname = usePathname();
  const items = groupNav(slug);
  return (
    <nav
      aria-label="Điều hướng nhóm"
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md rounded-full bg-card/94 p-1.5 shadow-float backdrop-blur-xl lg:hidden dark:bg-tile/94"
    >
      <ul className="grid auto-cols-fr grid-flow-col gap-1">
        {items.map(({ label, href, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-13 flex-col items-center justify-center gap-0.5 rounded-full px-1 text-xs transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset",
                  active ? "bg-brand-mint font-semibold text-accent-foreground" : "text-muted-foreground",
                )}
              >
                <Icon className="size-5" aria-hidden />
                <span className="truncate">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** What a host can open or leave on this device. Visible to everyone: a viewer gets the way in. */
export function ShellFooter({ slug, viewer, itemClass, className }: { slug: string; viewer: ShellViewer; /** How one line looks: a sidebar line or a menu line */ itemClass: string; className?: string }) {
  return (
    <div className={cn("flex flex-col", className)}>
      {viewer.hostPass ? (
        <>
          <Link href={`/g/${slug}/manage`} className={itemClass}>
            <Settings aria-hidden />
            Quản lý nhóm
          </Link>
          {viewer.admin ? null : (
            <form action={leaveHostMode.bind(null, slug)}>
              <button type="submit" className={itemClass}>
                <LogOut aria-hidden />
                Thoát chế độ host
              </button>
            </form>
          )}
        </>
      ) : (
        <Link href={`/g/${slug}/host`} className={itemClass}>
          <LogIn aria-hidden />
          Vào chế độ host
        </Link>
      )}
    </div>
  );
}
