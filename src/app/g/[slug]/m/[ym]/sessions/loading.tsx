import { CardSkeleton, HeaderSkeleton, LoadingPage, Skeleton } from "@/components/skeleton";
import { MonthTabs } from "@/features/fc/month-tabs";

export default function Loading() {
  return (
    <LoadingPage>
      <HeaderSkeleton context tabs={<MonthTabs />} />
      <CardSkeleton className="p-2 sm:p-2">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div key={i} className="flex items-center gap-4 p-3">
            <Skeleton className="h-15 w-17 shrink-0 rounded-2xl" />
            <div className="grid flex-1 gap-2">
              <Skeleton className="h-5 w-48 max-w-full" />
              <Skeleton className="h-3 w-64 max-w-full" />
            </div>
          </div>
        ))}
      </CardSkeleton>
    </LoadingPage>
  );
}
