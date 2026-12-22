"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, Settings, Shield, ShieldCheck } from "lucide-react";

import { Highlight, HighlightItem } from "@/components/animate-ui/primitives/effects/highlight";
import { AccentPicker } from "@/components/accent-picker";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/fc/badge";
import { cn } from "@/lib/utils";
import { leaveHostMode } from "@/server/actions/group";

import { groupNav } from "./nav";

export type ShellViewer = { admin: boolean; hostPass: boolean };

const footerItem =
  "flex min-h-12 w-full items-center gap-3 rounded-full px-4 text-left text-muted-foreground transition-colors hover:bg-card hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

/** Desktop navigation (lg and up), same layout as trip-management's trip sidebar. */
export function AppSidebar({ slug, groupName, viewer }: { slug: string; groupName: string; viewer: ShellViewer }) {
  const pathname = usePathname();
  const items = groupNav(slug);
  const activeHref = items.find((item) => item.match(pathname))?.href ?? null;

  return (
    <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col overflow-y-auto px-6 py-8 lg:flex">
      <Link href="/" className="self-start rounded-full px-4 text-2xl font-medium tracking-tight focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
        Fair Court
      </Link>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-11 items-center gap-3 self-start rounded-full px-4 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <ChevronLeft className="size-5 shrink-0" aria-hidden />
        Tất cả nhóm
      </Link>
      <p className="mt-4 truncate px-4 font-medium" title={groupName}>
        {groupName}
      </p>

      <nav aria-label="Điều hướng nhóm" className="mt-3 shrink-0">
        <Highlight controlledItems value={activeHref} className="inset-0 rounded-full bg-tile shadow-card">
          <ul className="space-y-1.5">
            {items.map(({ label, href, icon: Icon, match }) => {
              const active = match(pathname);
              return (
                <HighlightItem key={href} as="li" value={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-12 items-center gap-3 rounded-full px-4 transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      active ? "font-medium" : "bg-card/70 text-muted-foreground hover:bg-card hover:text-foreground",
                    )}
                  >
                    <Icon className={cn("size-5 shrink-0", active && "text-primary")} aria-hidden />
                    {label}
                  </Link>
                </HighlightItem>
              );
            })}
          </ul>
        </Highlight>
      </nav>

      <div className="mt-auto space-y-1 pt-8">
        <AccentPicker withLabel className="min-h-12 rounded-full px-4 text-base" />
        <ThemeToggle withLabel className="min-h-12 rounded-full px-4 text-base" />
        <ShellFooter slug={slug} viewer={viewer} className="flex" />
      </div>
    </aside>
  );
}

/** Mobile and tablet: bottom navigation, same pattern as trip-management's trip bottom bar. */
export function AppBottomBar({ slug }: { slug: string }) {
  const pathname = usePathname();
  const items = groupNav(slug);
  return (
    <nav
      aria-label="Điều hướng nhóm"
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md rounded-full bg-tile/90 p-1.5 shadow-float backdrop-blur-xl lg:hidden"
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
                  "flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-full px-1 text-xs transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset",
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
    <div className={cn("flex-col gap-1", className)}>
      {viewer.hostPass ? (
        <>
          <p className="flex px-4 py-1">
            <Badge tone="brand">
              <ShieldCheck className="size-3.5" aria-hidden />
              {viewer.admin ? "Admin" : "Chế độ host"}
            </Badge>
          </p>
          {viewer.admin ? null : (
            <form action={leaveHostMode.bind(null, slug)}>
              <button type="submit" className={footerItem}>
                <Shield className="size-5 shrink-0" aria-hidden />
                Thoát chế độ host
              </button>
            </form>
          )}
          <Link href={`/g/${slug}/manage`} className={footerItem}>
            <Settings className="size-5 shrink-0" aria-hidden />
            Quản lý nhóm
          </Link>
        </>
      ) : (
        <Link href={`/g/${slug}/host`} className={footerItem}>
          <Shield className="size-5 shrink-0" aria-hidden />
          Vào chế độ host
        </Link>
      )}
    </div>
  );
}
