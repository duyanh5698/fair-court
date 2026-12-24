"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, Settings, Shield, ShieldCheck } from "lucide-react";

import { Highlight, HighlightItem } from "@/components/animate-ui/primitives/effects/highlight";
import { AccentPicker } from "@/components/accent-picker";
import { Wordmark } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/fc/badge";
import { sideHighlight, sideItem, sideSetting } from "@/lib/side";
import { cn } from "@/lib/utils";
import { leaveHostMode } from "@/server/actions/group";

import { groupNav } from "./nav";

export type ShellViewer = { admin: boolean; hostPass: boolean };

/** Desktop navigation (lg and up): the group on the paper itself, the open page on a white key. */
export function AppSidebar({ slug, groupName, viewer }: { slug: string; groupName: string; viewer: ShellViewer }) {
  const pathname = usePathname();
  const items = groupNav(slug);
  const activeHref = items.find((item) => item.match(pathname))?.href ?? null;

  return (
    <aside className="sticky top-0 hidden h-dvh w-66 shrink-0 flex-col overflow-y-auto px-4 py-6 lg:flex">
      <Link href="/" className="self-start rounded-lg px-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
        <Wordmark />
      </Link>

      <div className="mt-8 px-3">
        <Link
          href="/"
          className="-ml-1 inline-flex min-h-8 items-center gap-0.5 rounded-md pr-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <ChevronLeft className="size-4 shrink-0" aria-hidden />
          Tất cả nhóm
        </Link>
        <p className="fc-title mt-1 line-clamp-3 text-[1.0625rem] leading-snug wrap-anywhere" title={groupName}>
          {groupName}
        </p>
      </div>

      <nav aria-label="Điều hướng nhóm" className="mt-4 shrink-0">
        <Highlight controlledItems value={activeHref} className={sideHighlight}>
          <ul className="space-y-0.5">
            {items.map(({ label, href, icon: Icon, match }) => {
              const active = match(pathname);
              return (
                <HighlightItem key={href} as="li" value={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-3 rounded-xl px-3 transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      active ? "font-medium" : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground",
                    )}
                  >
                    <Icon className={cn("size-4.5 shrink-0", active && "text-primary")} aria-hidden />
                    {label}
                  </Link>
                </HighlightItem>
              );
            })}
          </ul>
        </Highlight>
      </nav>

      <div className="mt-auto space-y-0.5 pt-8">
        <ShellFooter slug={slug} viewer={viewer} className="flex" />
        <AccentPicker withLabel className={sideSetting} />
        <ThemeToggle withLabel className={sideSetting} />
      </div>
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
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md rounded-[1.25rem] bg-card/92 p-1.5 shadow-float backdrop-blur-xl lg:hidden dark:bg-tile/92"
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
                  "flex min-h-13 flex-col items-center justify-center gap-0.5 rounded-[0.875rem] px-1 text-xs transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset",
                  active ? "bg-brand-soft font-medium text-primary" : "text-muted-foreground",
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

/** Host status on this device, with the one button that changes it. Visible to everyone. */
export function ShellFooter({ slug, viewer, className }: { slug: string; viewer: ShellViewer; className?: string }) {
  return (
    <div className={cn("flex-col gap-0.5", className)}>
      {viewer.hostPass ? (
        <>
          <p className="flex px-3 pb-1.5">
            <Badge tone="brand">
              <ShieldCheck className="size-3.5" aria-hidden />
              {viewer.admin ? "Admin" : "Chế độ host"}
            </Badge>
          </p>
          <Link href={`/g/${slug}/manage`} className={sideItem}>
            <Settings className="size-4.5 shrink-0" aria-hidden />
            Quản lý nhóm
          </Link>
          {viewer.admin ? null : (
            <form action={leaveHostMode.bind(null, slug)}>
              <button type="submit" className={sideItem}>
                <Shield className="size-4.5 shrink-0" aria-hidden />
                Thoát chế độ host
              </button>
            </form>
          )}
        </>
      ) : (
        <Link href={`/g/${slug}/host`} className={sideItem}>
          <Shield className="size-4.5 shrink-0" aria-hidden />
          Vào chế độ host
        </Link>
      )}
    </div>
  );
}
