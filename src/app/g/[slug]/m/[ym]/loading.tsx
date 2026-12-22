import { HeaderSkeleton, LoadingPage, Skeleton } from "@/components/skeleton";
import { MonthTabs } from "@/features/fc/month-tabs";

export default function Loading() {
  return (
    <LoadingPage>
      <div className="grid gap-5">
        <HeaderSkeleton />
        <MonthTabs />
      </div>
      <div className="grid gap-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
    </LoadingPage>
  );
}
