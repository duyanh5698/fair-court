import { CardSkeleton, HeaderSkeleton, LoadingPage, RowsSkeleton, Skeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <LoadingPage>
      <HeaderSkeleton action />
      <CardSkeleton title>
        <RowsSkeleton rows={2} />
      </CardSkeleton>
      <CardSkeleton title>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Skeleton className="h-18 rounded-lg" />
          <Skeleton className="h-18 rounded-lg" />
        </div>
      </CardSkeleton>
    </LoadingPage>
  );
}
