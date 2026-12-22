"use client";

import { useEffect } from "react";

import { useBackGuard } from "./use-back-guard";

/** While `unsaved`, ask before a link, the Back button, a reload or closing the tab throws the changes away. */
export function useLeaveWarning(unsaved: boolean, question: string) {
  useBackGuard(unsaved, () => {
    if (!window.confirm(question)) return false;
    // This step only used up the guard's own entry: take the real one once it is gone
    window.setTimeout(() => window.history.back());
    return true;
  });
  useEffect(() => {
    if (!unsaved) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      if (window.confirm(question)) return;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [unsaved, question]);
}
