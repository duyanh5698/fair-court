import { CardSkeleton, HeaderSkeleton, LoadingPage, Skeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <LoadingPage>
      <HeaderSkeleton />
      <Skeleton className="h-14 rounded-2xl" />
      <div>
        <Skeleton className="mb-5 h-6 w-28" />
        <CardSkeleton className="p-0 sm:p-0">
          {[0, 1].map((i) => (
            <div key={i} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-5 sm:px-6">
              <div className="grid gap-2.5">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-64 max-w-full" />
              </div>
              <Skeleton className="h-9 w-32" />
            </div>
          ))}
        </CardSkeleton>
      </div>
    </LoadingPage>
  );
}
