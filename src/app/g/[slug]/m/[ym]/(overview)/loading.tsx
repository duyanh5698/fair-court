import { CardSkeleton, HeaderSkeleton, LoadingPage, RowsSkeleton, Skeleton } from "@/components/skeleton";
import { MonthTabs } from "@/features/fc/month-tabs";

export default function Loading() {
  return (
    <LoadingPage>
      <HeaderSkeleton context tabs={<MonthTabs />} />
      {/* The month's bill: the answer, then its lines */}
      <CardSkeleton className="grid grid-cols-1 gap-x-10 gap-y-6 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @3xl:p-8">
        <div className="grid content-between gap-5">
          <Skeleton className="h-6 w-24" />
          <div className="grid gap-3">
            <Skeleton className="h-11 w-56 max-w-full" />
            <Skeleton className="h-4 w-36" />
          </div>
        </div>
        <div className="grid gap-3.5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center justify-between gap-4">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        </div>
      </CardSkeleton>
      <CardSkeleton title>
        <Skeleton className="mb-2 h-14 rounded-xl" />
        <RowsSkeleton rows={8} />
      </CardSkeleton>
    </LoadingPage>
  );
}
