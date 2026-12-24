import { CardSkeleton, HeaderSkeleton, LoadingPage, RowsSkeleton, Skeleton, StatSkeleton } from "@/components/skeleton";
import { MonthTabs } from "@/features/fc/month-tabs";

export default function Loading() {
  return (
    <LoadingPage>
      <HeaderSkeleton context tabs={<MonthTabs />} />
      {/* The month in three figures */}
      <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-3">
        <StatSkeleton />
        <StatSkeleton />
        <StatSkeleton />
      </div>
      <CardSkeleton title>
        <Skeleton className="mb-2 h-14 rounded-xl" />
        <RowsSkeleton rows={8} />
      </CardSkeleton>
    </LoadingPage>
  );
}
