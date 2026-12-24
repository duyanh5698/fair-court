import { CardSkeleton, HeaderSkeleton, LoadingPage, Skeleton } from "@/components/skeleton";
import { MonthTabs } from "@/features/fc/month-tabs";

export default function Loading() {
  return (
    <LoadingPage>
      <HeaderSkeleton context tabs={<MonthTabs />} />
      <CardSkeleton className="p-0 sm:p-0">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div key={i} className="flex items-center gap-4 border-t px-4 py-4 first:border-t-0 sm:px-6">
            <Skeleton className="h-15 w-14 shrink-0 rounded-xl" />
            <div className="grid flex-1 gap-2">
              <Skeleton className="h-5 w-48 max-w-full" />
              <Skeleton className="h-3.5 w-64 max-w-full" />
              <Skeleton className="h-5 w-36 rounded-full" />
            </div>
          </div>
        ))}
      </CardSkeleton>
    </LoadingPage>
  );
}
