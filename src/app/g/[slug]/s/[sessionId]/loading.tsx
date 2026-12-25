import { CardSkeleton, LoadingPage, RowsSkeleton, Skeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <LoadingPage>
      <div className="grid grid-cols-1 gap-2">
        <div className="flex h-11 items-center lg:h-12"><Skeleton className="h-4 w-40" /></div>
        <Skeleton className="h-28 rounded-3xl sm:h-30" />
      </div>
      <div className="grid grid-cols-1 gap-6 @4xl:grid-cols-[1.6fr_1fr] @[80rem]:grid-cols-[minmax(0,1fr)_28rem]">
        <div className="grid grid-cols-1 content-start gap-6">
          <CardSkeleton title>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 @[80rem]:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          </CardSkeleton>
          <CardSkeleton title>
            <RowsSkeleton rows={5} />
          </CardSkeleton>
        </div>
        <CardSkeleton title className="self-start">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-4 h-52 rounded-2xl" />
        </CardSkeleton>
      </div>
    </LoadingPage>
  );
}
