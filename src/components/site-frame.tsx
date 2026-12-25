import Link from "next/link";

import { AccentPicker } from "@/components/accent-picker";
import { Wordmark } from "@/components/brand-mark";
import { HeaderTools } from "@/components/header-tools";
import { ThemeToggle } from "@/components/theme-toggle";
import { sidePanel, sideRule } from "@/lib/side";

type Props = {
  /** Under the name in the sidebar: where one can go from here */
  nav?: React.ReactNode;
  /** The sidebar's last lines, under its rule (laptops) */
  foot?: React.ReactNode;
  /** The same as icons, at the end of the top bar (phones) */
  bar?: React.ReactNode;
  children: React.ReactNode;
};

/** The frame of the pages outside a group (all groups, admin, sign in): the group frame without a group. */
export function SiteFrame({ nav, foot, bar, children }: Props) {
  return (
    <div className="flex min-h-page flex-1">
      <aside className={sidePanel}>
        <Link href="/" className="mx-5 self-start rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          <Wordmark />
        </Link>
        <div className="mt-8">{nav}</div>
        {foot ? (
          <>
            <hr className={sideRule} />
            {foot}
          </>
        ) : null}
        <p className="mt-auto px-6 pt-8 text-xs text-muted-foreground">© Fair Court</p>
      </aside>

      <div className="relative mx-auto flex max-w-[144rem] min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 px-4 md:px-8 lg:hidden">
          <Link href="/" className="rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            <Wordmark />
          </Link>
          <div className="-mr-2 flex items-center">
            <AccentPicker />
            <ThemeToggle />
            {bar}
          </div>
        </header>
        <HeaderTools className="right-8" />
        {children}
      </div>
    </div>
  );
}

/** An icon at the end of the phone top bar */
export const barIcon =
  "inline-flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

/** Where a page of this frame puts its content */
export const siteMain = "@container w-full min-w-0 flex-1 px-4 pt-2 pb-10 md:px-8 md:pt-4 lg:pt-7 lg:pb-16";
