"use client";

import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { animate, motion, motionValue, useReducedMotion, type Transition } from "motion/react";

import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

import { monthNav } from "./nav";

/** Same movement as the sidebar's highlight */
const SLIDE: Transition = { type: "spring", stiffness: 350, damping: 35 };

/**
 * The key under the open tab. Every page of the month, and its loading screen, draws its own tab bar,
 * so the pill's place is kept out here: the next bar goes on from where the last one was.
 */
const pill = { x: motionValue(0), width: motionValue(0), href: null as string | null, left: 0, size: 0 };
let bars = 0;

function movePill(href: string, left: number, size: number, slide: boolean) {
  if (pill.href === href && pill.left === left && pill.size === size) return;
  // Only a change of tab slides; a new width (font loaded, screen turned) is followed at once
  if (slide && pill.href !== null && pill.href !== href) {
    animate(pill.x, left, SLIDE);
    animate(pill.width, size, SLIDE);
  } else {
    pill.x.jump(left);
    pill.width.jump(size);
  }
  Object.assign(pill, { href, left, size });
}

function hidePill() {
  pill.width.jump(0);
  pill.href = null;
}

/** Tabs for the pages inside one month, shown under the page title. Reads the month from the URL so the loading screen can show it too. */
export function MonthTabs() {
  const { slug, ym } = useParams<{ slug: string; ym: string }>();
  const pathname = usePathname();
  const items = monthNav(slug, ym);
  const activeHref = items.find((item) => item.match(pathname))?.href ?? null;
  const list = useRef<HTMLUListElement>(null);
  const reduceMotion = useReducedMotion();
  const hydrated = useHydrated();

  useLayoutEffect(() => {
    bars++;
    return () => {
      bars--;
      // No other bar took over: the month was left, so the next one starts afresh
      window.setTimeout(() => {
        if (bars === 0) hidePill();
      });
    };
  }, []);

  useLayoutEffect(() => {
    const tab = list.current?.querySelector<HTMLElement>("[aria-current=page]");
    if (!activeHref || !tab) return hidePill();
    const follow = () => movePill(activeHref, tab.offsetLeft, tab.offsetWidth, !reduceMotion);
    follow();
    const observer = new ResizeObserver(follow);
    observer.observe(tab);
    return () => observer.disconnect();
  }, [activeHref, reduceMotion]);

  return (
    <nav aria-label="Các trang của tháng" className="-m-2 max-w-[calc(100%+1rem)] overflow-x-auto p-2">
      <ul ref={list} className="relative flex w-max min-w-max gap-1 rounded-full bg-card p-1 shadow-card">
        <motion.li aria-hidden role="presentation" style={{ x: pill.x, width: pill.width }} className="absolute inset-y-1 left-0 rounded-full bg-primary" />
        {items.map(({ label, href }) => {
          const active = href === activeHref;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none pointer-coarse:min-h-11 sm:px-5",
                  active ? "text-primary-foreground" : "text-foreground/75 hover:text-primary",
                  // Until the key has been measured
                  active && !hydrated && "bg-primary",
                )}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
