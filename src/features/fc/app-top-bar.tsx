"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, EllipsisVertical } from "lucide-react";

import { AccentPicker } from "@/components/accent-picker";
import { BrandMark } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

import { sideItem, sideSetting } from "@/lib/side";

import { ShellFooter, type ShellViewer } from "./app-nav";

/** Phones and tablets: group name on top, everything the desktop sidebar has besides navigation in a menu. */
export function AppTopBar({ slug, groupName, viewer }: { slug: string; groupName: string; viewer: ShellViewer }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="flex items-center gap-3 px-4 py-3 lg:hidden">
      <Link href={`/g/${slug}`} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
        <BrandMark className="size-9" />
        <span className="min-w-0">
          <span className="block text-xs leading-tight text-muted-foreground">Fair Court</span>
          <span className="block truncate leading-snug font-medium">{groupName}</span>
        </span>
      </Link>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          aria-label="Mở menu"
          className="flex size-11 items-center justify-center rounded-xl bg-card shadow-card transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none dark:bg-tile"
        >
          <EllipsisVertical className="size-5" aria-hidden />
        </PopoverTrigger>
        <PopoverContent
          aria-label="Menu"
          align="end"
          className="w-72 gap-0.5 p-2"
          // Following a link leaves the page; the menu should not stay over the next one
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) setOpen(false);
          }}
        >
          <Link href="/" className={sideItem}>
            <ChevronLeft className="size-4.5 shrink-0" aria-hidden />
            Tất cả nhóm
          </Link>
          <ShellFooter slug={slug} viewer={viewer} className="flex" />
          <AccentPicker withLabel className={sideSetting} />
          <ThemeToggle withLabel className={sideSetting} />
        </PopoverContent>
      </Popover>
    </header>
  );
}
