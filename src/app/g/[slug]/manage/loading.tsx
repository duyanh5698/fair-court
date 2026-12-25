import { CardSkeleton, HeaderSkeleton, LoadingPage, RowsSkeleton, Skeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <LoadingPage>
      <HeaderSkeleton action />
      <div className="grid grid-cols-1 items-start gap-6 @[80rem]:grid-cols-[minmax(0,1fr)_28rem]">
        <CardSkeleton title>
          <RowsSkeleton rows={2} />
        </CardSkeleton>
        <CardSkeleton title>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 @[80rem]:grid-cols-1">
            <Skeleton className="h-18 rounded-lg" />
            <Skeleton className="h-18 rounded-lg" />
          </div>
        </CardSkeleton>
      </div>
    </LoadingPage>
  );
}
