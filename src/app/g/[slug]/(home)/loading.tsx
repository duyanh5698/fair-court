import { CardSkeleton, HeaderSkeleton, LoadingPage, Skeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <LoadingPage>
      <HeaderSkeleton />
      <Skeleton className="h-12 max-sm:rounded-3xl" />
      <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
        {[0, 1].map((i) => (
          <CardSkeleton key={i} title>
            <Skeleton className="h-4 w-56 max-w-full" />
            <div className="mt-6 flex items-center justify-between">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-7 w-32" />
            </div>
          </CardSkeleton>
        ))}
      </div>
    </LoadingPage>
  );
}
