import Link from "next/link";
import { Shield, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { forgetMe, leaveHostMode } from "@/server/actions/group";
import type { Viewer } from "@/server/access";

export function SiteHeader({ slug, groupName, viewer }: { slug: string; groupName: string; viewer: Viewer }) {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link href={`/g/${slug}`} className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">Fair Court</p>
          <p className="truncate font-heading text-lg font-bold">{groupName}</p>
        </Link>
        {viewer.memberName ? (
          <span className="hidden items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-sm font-semibold text-primary sm:inline-flex">
            <UserRound className="size-4" aria-hidden />
            {viewer.memberName}
          </span>
        ) : null}
        {viewer.hostPass && !viewer.admin ? (
          <form action={leaveHostMode.bind(null, slug)}>
            <Button size="sm" variant="outline" type="submit">
              <Shield className="size-4" aria-hidden />
              Thoát host
            </Button>
          </form>
        ) : null}
        {viewer.memberName && !viewer.admin ? (
          <form action={forgetMe.bind(null, slug)}>
            <Button size="sm" variant="ghost" type="submit">
              Đổi người
            </Button>
          </form>
        ) : null}
        {viewer.admin ? (
          <Link href={`/admin/g/${slug}`} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
            Quản trị
          </Link>
        ) : null}
      </div>
    </header>
  );
}
