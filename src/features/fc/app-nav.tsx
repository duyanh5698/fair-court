"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, Settings, Shield, ShieldCheck } from "lucide-react";

import { Highlight, HighlightItem } from "@/components/animate-ui/primitives/effects/highlight";
import { AccentPicker } from "@/components/accent-picker";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";
import { leaveHostMode } from "@/server/actions/group";

import { groupNav } from "./nav";

export type ShellViewer = { admin: boolean; hostPass: boolean };

const footerItem =
  "flex min-h-12 w-full items-center gap-3 rounded-[14px] px-4 text-left font-semibold text-muted-foreground transition-colors hover:bg-panel hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

/** Desktop navigation (lg and up), same layout as trip-management's trip sidebar. */
export function AppSidebar({ slug, groupName, viewer }: { slug: string; groupName: string; viewer: ShellViewer }) {
  const pathname = usePathname();
  const items = groupNav(slug);
  const activeHref = items.find((item) => item.match(pathname))?.href ?? null;

  return (
    <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col overflow-y-auto px-6 py-8 lg:flex">
      <Link href="/" className="px-2 font-heading text-2xl font-bold">
        Fair Court
      </Link>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-11 items-center gap-1 self-start rounded-md px-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Tất cả nhóm
      </Link>
      <p className="mt-4 truncate px-2 font-heading text-lg font-bold" title={groupName}>
        {groupName}
      </p>

      <nav aria-label="Điều hướng nhóm" className="mt-3 shrink-0">
        <Highlight controlledItems value={activeHref} className="inset-0 rounded-[14px] bg-primary shadow-brand-glow">
          <ul className="space-y-2">
            {items.map(({ label, href, icon: Icon, match }) => {
              const active = match(pathname);
              return (
                <HighlightItem key={href} as="li" value={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-14 items-center gap-3.5 rounded-[14px] px-4 text-lg font-semibold transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none",
                      active ? "text-primary-foreground" : "text-muted-foreground hover:bg-panel hover:text-foreground",
                    )}
                  >
                    <Icon className="size-6 shrink-0" aria-hidden strokeWidth={active ? 2.25 : 2} />
                    {label}
                  </Link>
                </HighlightItem>
              );
            })}
          </ul>
        </Highlight>
      </nav>

      <div className="mt-auto space-y-1 pt-8">
        <AccentPicker withLabel className="min-h-12 rounded-[14px] px-4 text-base font-semibold" />
        <ThemeToggle withLabel className="min-h-12 rounded-[14px] px-4 text-base font-semibold" />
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
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur lg:hidden"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-4">
        {items.map(({ label, href, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <Icon className="size-5" aria-hidden strokeWidth={active ? 2.25 : 2} />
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
          <p className="mx-1 mb-1 inline-flex w-fit items-center gap-2 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
            <ShieldCheck className="size-3.5" aria-hidden />
            {viewer.admin ? "Admin" : "Chế độ host"}
          </p>
          {viewer.admin ? null : (
            <form action={leaveHostMode.bind(null, slug)}>
              <button type="submit" className={footerItem}>
                <Shield className="size-6 shrink-0" aria-hidden />
                Thoát chế độ host
              </button>
            </form>
          )}
          <Link href={`/g/${slug}/manage`} className={footerItem}>
            <Settings className="size-6 shrink-0" aria-hidden />
            Quản lý nhóm
          </Link>
        </>
      ) : (
        <Link href={`/g/${slug}/host`} className={footerItem}>
          <Shield className="size-6 shrink-0" aria-hidden />
          Vào chế độ host
        </Link>
      )}
      {viewer.admin ? (
        <Link href={`/admin/g/${slug}`} className={footerItem}>
          <ShieldCheck className="size-6 shrink-0" aria-hidden />
          Trang quản trị
        </Link>
      ) : null}
    </div>
  );
}
