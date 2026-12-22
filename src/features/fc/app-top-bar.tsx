"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, EllipsisVertical } from "lucide-react";

import { AccentPicker } from "@/components/accent-picker";
import { ThemeToggle } from "@/components/theme-toggle";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

import { ShellFooter, type ShellViewer } from "./app-nav";

const item = "min-h-12 rounded-lg px-4 text-base font-semibold";

/** Phones and tablets: group name on top, everything the desktop sidebar has besides navigation in a menu. */
export function AppTopBar({ slug, groupName, viewer }: { slug: string; groupName: string; viewer: ShellViewer }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="flex items-center gap-3 px-4 py-3 lg:hidden">
      <Link href={`/g/${slug}`} className="min-w-0 flex-1 rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
        <p className="font-heading text-xs font-semibold text-muted-foreground">Fair Court</p>
        <p className="truncate font-heading text-lg font-bold">{groupName}</p>
      </Link>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          aria-label="Mở menu"
          className="flex size-11 items-center justify-center rounded-full border bg-card transition-colors hover:bg-panel focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <EllipsisVertical className="size-5" aria-hidden />
        </PopoverTrigger>
        <PopoverContent
          align="end"
          className="w-68 gap-1 rounded-2xl p-2"
          // Following a link leaves the page; the menu should not stay over the next one
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) setOpen(false);
          }}
        >
          <Link href="/" className={`flex items-center gap-3 text-muted-foreground transition-colors hover:bg-panel hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${item}`}>
            <ChevronLeft className="size-5 shrink-0" aria-hidden />
            Tất cả nhóm
          </Link>
          <AccentPicker withLabel className={item} />
          <ThemeToggle withLabel className={item} />
          <ShellFooter slug={slug} viewer={viewer} className="flex border-t pt-2" />
        </PopoverContent>
      </Popover>
    </header>
  );
}
