import Link from "next/link";

import { AccentPicker } from "@/components/accent-picker";
import { Wordmark } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { sideSetting } from "@/lib/side";

type Props = {
  /** Under the name in the sidebar: where one can go from here */
  nav?: React.ReactNode;
  /** The sidebar's last lines, after the colour and light settings (laptops) */
  foot?: React.ReactNode;
  /** The same as icons, at the end of the top bar (phones) */
  bar?: React.ReactNode;
  children: React.ReactNode;
};

/** The frame of the pages outside a group (all groups, admin, sign in): the group frame without a group. */
export function SiteFrame({ nav, foot, bar, children }: Props) {
  return (
    <div className="flex min-h-dvh flex-1">
      <aside className="sticky top-0 hidden h-dvh w-66 shrink-0 flex-col overflow-y-auto px-4 py-6 lg:flex">
        <Link href="/" className="self-start rounded-lg px-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          <Wordmark />
        </Link>
        {nav}
        <div className="mt-auto space-y-0.5 pt-8">
          <AccentPicker withLabel className={sideSetting} />
          <ThemeToggle withLabel className={sideSetting} />
          {foot}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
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
        {children}
      </div>
    </div>
  );
}

/** An icon at the end of the phone top bar */
export const barIcon =
  "inline-flex size-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

/** Where a page of this frame puts its content */
export const siteMain = "@container w-full max-w-[1240px] min-w-0 flex-1 px-4 pt-2 pb-10 md:px-8 md:pt-4 lg:px-6 lg:pt-9 lg:pb-16";
