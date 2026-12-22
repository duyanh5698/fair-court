"use client";

import { useEffect, useState } from "react";
import { Layers, House, type LucideIcon } from "lucide-react";

import { Highlight, HighlightItem } from "@/components/animate-ui/primitives/effects/highlight";
import { cn } from "@/lib/utils";

const ITEMS: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "top", label: "Trang chủ", icon: House },
  { id: "groups", label: "Các nhóm", icon: Layers },
];

const OFFSET = 140;

/** Home sidebar: jumps to a section and highlights the one being read (same as trip-management). */
export function HomeNav({ sections }: { sections: string[] }) {
  const items = ITEMS.filter((item) => item.id === "top" || sections.includes(item.id));
  const [active, setActive] = useState("top");

  useEffect(() => {
    const ids = ITEMS.filter((item) => item.id !== "top" && sections.includes(item.id)).map((item) => item.id);
    let frame = 0;
    function update() {
      frame = 0;
      let current = "top";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= OFFSET) current = id;
      }
      setActive(current);
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [sections]);

  function go(event: React.MouseEvent<HTMLAnchorElement>, id: string) {
    event.preventDefault();
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (id === "top") {
      window.scrollTo({ top: 0, behavior });
      history.replaceState(null, "", window.location.pathname);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior, block: "start" });
      history.replaceState(null, "", `#${id}`);
    }
    requestAnimationFrame(() => setActive(id));
  }

  return (
    <nav aria-label="Trang chủ" className="mt-10 shrink-0">
      <Highlight controlledItems value={active} click={false} className="inset-0 rounded-lg bg-primary shadow-brand-glow">
        <ul className="space-y-2">
          {items.map(({ id, label, icon: Icon }) => {
            const current = active === id;
            return (
              <HighlightItem key={id} as="li" value={id}>
                <a
                  href={id === "top" ? "/" : `#${id}`}
                  onClick={(event) => go(event, id)}
                  aria-current={current ? "location" : undefined}
                  className={cn(
                    "flex min-h-14 items-center gap-3.5 rounded-lg px-4 text-lg font-semibold transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none",
                    current ? "text-primary-foreground" : "text-muted-foreground hover:bg-panel hover:text-foreground",
                  )}
                >
                  <Icon className="size-6 shrink-0" aria-hidden />
                  {label}
                </a>
              </HighlightItem>
            );
          })}
        </ul>
      </Highlight>
    </nav>
  );
}
