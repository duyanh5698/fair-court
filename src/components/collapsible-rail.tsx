"use client";

import { createContext, use, useState } from "react";
import { PanelRightClose, PanelRightOpen } from "lucide-react";

import { RAIL_COOKIES, type RailKind } from "@/lib/rail";
import { cn } from "@/lib/utils";

const RailContext = createContext<(collapsed: boolean) => void>(() => {});

const toggleClass =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-panel text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

/**
 * The right column on wide screens, which can fold into a thin strip so the page gets the room.
 * The choice is kept in a cookie, so the server renders it the same way on the next visit.
 */
export function CollapsibleRail({
  kind,
  label,
  initiallyCollapsed,
  collapsedContent,
  children,
}: {
  /** Which cookie keeps the choice: the home page and the trip pages fold separately */
  kind: RailKind;
  label: string;
  initiallyCollapsed: boolean;
  /** Shown in the thin strip under the open button */
  collapsedContent?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(initiallyCollapsed);

  function toggle(next: boolean) {
    setCollapsed(next);
    document.cookie = `${RAIL_COOKIES[kind]}=${next ? "closed" : "open"}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <aside
      aria-label={label}
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 overflow-x-hidden overflow-y-auto transition-[width] duration-300 ease-out motion-reduce:transition-none min-[1440px]:block",
        collapsed ? "w-20" : "w-[22rem]",
      )}
    >
      {collapsed ? (
        <div className="flex flex-col items-center gap-5 py-8">
          <button type="button" onClick={() => toggle(false)} aria-label="Mở cột bên phải" aria-expanded={false} title="Mở cột bên phải" className={toggleClass}>
            <PanelRightOpen className="size-5" aria-hidden />
          </button>
          {collapsedContent}
        </div>
      ) : (
        // Fixed width, so the content does not reflow while the column slides open
        <div className="flex w-[22rem] flex-col gap-10 px-8 py-8">
          <RailContext value={toggle}>{children}</RailContext>
        </div>
      )}
    </aside>
  );
}

/** The fold button, placed by the rail's content (next to the viewer's name). */
export function RailCollapseButton() {
  const toggle = use(RailContext);
  return (
    <button type="button" onClick={() => toggle(true)} aria-label="Thu gọn cột bên phải" aria-expanded title="Thu gọn cột bên phải" className={toggleClass}>
      <PanelRightClose className="size-5" aria-hidden />
    </button>
  );
}
