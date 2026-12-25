import Link from "next/link";
import { House } from "lucide-react";

import { sideHighlight, sideLink, sideLinkIcon } from "@/lib/side";
import { cn } from "@/lib/utils";

/** Home sidebar: the home page is the list of groups, so it is the only page here and always the open one. */
export function HomeNav() {
  return (
    <nav aria-label="Trang chủ" className="relative shrink-0">
      <span aria-hidden className={cn("absolute", sideHighlight)} />
      <Link href="/" aria-current="page" className={cn(sideLink, "font-semibold text-accent-foreground")}>
        <span className={cn(sideLinkIcon, "text-solid-foreground")}>
          <House aria-hidden />
        </span>
        Trang chủ
      </Link>
    </nav>
  );
}
