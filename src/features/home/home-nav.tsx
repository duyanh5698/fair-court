"use client";

import { useEffect, useState } from "react";
import { Layers, House, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";

import { Highlight, HighlightItem } from "@/components/animate-ui/primitives/effects/highlight";
import { sideHighlight, sideLink, sideLinkIcon } from "@/lib/side";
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
      // At the very top the page itself is what is being read, however near its first part starts
      if (window.scrollY > 0) {
        for (const id of ids) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= OFFSET) current = id;
        }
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
    <nav aria-label="Trang chủ" className="shrink-0">
      {/* The panel stays put while the page scrolls, so the bar's place is counted from here, not from the page's top */}
      <motion.div layout layoutRoot>
      <Highlight controlledItems value={active} click={false} className={sideHighlight}>
        <ul className="space-y-1">
          {items.map(({ id, label, icon: Icon }) => {
            const current = active === id;
            return (
              <HighlightItem key={id} as="li" value={id}>
                <a
                  href={id === "top" ? "/" : `#${id}`}
                  onClick={(event) => go(event, id)}
                  aria-current={current ? "location" : undefined}
                  className={cn(sideLink, current ? "font-semibold text-accent-foreground" : "hover:text-primary")}
                >
                  <span className={cn(sideLinkIcon, "transition-colors duration-300", current ? "text-solid-foreground" : "text-muted-foreground")}>
                    <Icon aria-hidden />
                  </span>
                  {label}
                </a>
              </HighlightItem>
            );
          })}
        </ul>
      </Highlight>
      </motion.div>
    </nav>
  );
}
