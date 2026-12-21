import Link from "next/link";
import { EllipsisVertical } from "lucide-react";

import { ShellFooter, type ShellViewer } from "./app-nav";

/** Phones and tablets: group name on top, account actions in a menu (desktop uses the sidebar footer). */
export function AppTopBar({ slug, groupName, viewer }: { slug: string; groupName: string; viewer: ShellViewer }) {
  return (
    <header className="flex items-center gap-3 px-4 pt-4 lg:hidden">
      <Link href={`/g/${slug}`} className="min-w-0 flex-1">
        <p className="font-heading text-xs font-semibold text-muted-foreground">Fair Court</p>
        <p className="truncate font-heading text-lg font-bold">{groupName}</p>
      </Link>
      <details className="relative">
        <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full border bg-card hover:bg-panel" aria-label="Chế độ host">
          <EllipsisVertical className="size-5" aria-hidden />
        </summary>
        <div className="absolute right-0 z-50 mt-2 w-64 rounded-[20px] border bg-card p-2 shadow-lg">
          <ShellFooter slug={slug} viewer={viewer} />
        </div>
      </details>
    </header>
  );
}
