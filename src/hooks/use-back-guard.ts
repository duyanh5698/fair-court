"use client";

import { useEffect, useRef } from "react";

type Guard = { href: string; onBack: () => boolean };

/** Open guards, the newest last. Each one owns an extra history entry for the page it is on. */
const guards: Guard[] = [];
/** Traversals this module started itself */
let ownSteps = 0;
let releasing: { guard: Guard; timer: number } | null = null;
let listening = false;

function onPopState(event: PopStateEvent) {
  const guard = guards.at(-1);
  if (ownSteps > 0) ownSteps -= 1;
  else if (!guard || window.location.href !== guard.href) return;
  else if (guard.onBack()) guards.splice(guards.indexOf(guard), 1);
  else window.history.pushState(null, "", guard.href);
  // Both entries are the same page: the router has nothing to restore, and doing so could drop a refresh under way
  event.stopImmediatePropagation();
}

function drop(guard: Guard) {
  const index = guards.indexOf(guard);
  if (index < 0) return;
  guards.splice(index, 1);
  // After a link or a redirect the extra entry is no longer the current one: leave it alone
  if (window.location.href !== guard.href) return;
  ownSteps += 1;
  window.history.back();
}

/**
 * While `active`, the browser's Back button calls `onBack` instead of leaving the page.
 * Return true when Back did its job (a popup closed), false to stay guarded.
 */
export function useBackGuard(active: boolean, onBack: () => boolean) {
  const latest = useRef(onBack);
  useEffect(() => {
    latest.current = onBack;
  });
  useEffect(() => {
    if (!active) return;
    let guard: Guard;
    if (releasing && releasing.guard.href === window.location.href) {
      // Closed and opened again in the same moment (also React's double run in development): keep the entry
      window.clearTimeout(releasing.timer);
      guard = releasing.guard;
      releasing = null;
      guard.onBack = () => latest.current();
    } else {
      guard = { href: window.location.href, onBack: () => latest.current() };
      if (!listening) {
        // Capture: runs before the router's own listener
        window.addEventListener("popstate", onPopState, true);
        listening = true;
      }
      guards.push(guard);
      window.history.pushState(null, "", guard.href);
    }
    return () => {
      if (!guards.includes(guard)) return;
      const timer = window.setTimeout(() => {
        releasing = null;
        drop(guard);
      });
      releasing = { guard, timer };
    };
  }, [active]);
}
