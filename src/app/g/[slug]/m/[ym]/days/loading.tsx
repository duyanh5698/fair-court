import { CardSkeleton, HeaderSkeleton, LoadingPage, RowsSkeleton, Skeleton } from "@/components/skeleton";
import { MonthTabs } from "@/features/fc/month-tabs";

export default function Loading() {
  return (
    <LoadingPage>
      <HeaderSkeleton context tabs={<MonthTabs />} />
      {/* One card per session on phones and tablets, one table on laptops: same switch as the page */}
      <div className="grid grid-cols-1 gap-3 @xl:grid-cols-2 @4xl:hidden">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-40 rounded-3xl" />
        ))}
      </div>
      <CardSkeleton className="hidden @4xl:block">
        <RowsSkeleton rows={8} />
      </CardSkeleton>
    </LoadingPage>
  );
}
