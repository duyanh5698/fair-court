import { CardSkeleton, HeaderSkeleton, LoadingPage, RowsSkeleton, Skeleton } from "@/components/skeleton";
import { MonthTabs } from "@/features/fc/month-tabs";

export default function Loading() {
  return (
    <LoadingPage>
      <HeaderSkeleton context tabs={<MonthTabs />} />
      <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-[1fr_1.15fr]">
        <Skeleton className="h-52 rounded-3xl @3xl:h-auto" />
        <CardSkeleton className="p-2 sm:p-2">
          <div className="grid grid-cols-1 gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex min-h-16 items-center justify-between gap-4 rounded-2xl bg-tile px-5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-6 w-32" />
              </div>
            ))}
          </div>
        </CardSkeleton>
      </div>
      <CardSkeleton title>
        <Skeleton className="mb-2 h-16 rounded-2xl" />
        <RowsSkeleton rows={8} />
      </CardSkeleton>
    </LoadingPage>
  );
}
