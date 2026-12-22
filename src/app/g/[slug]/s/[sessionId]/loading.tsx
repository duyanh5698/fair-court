import { CardSkeleton, HeaderSkeleton, LoadingPage, RowsSkeleton, Skeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <LoadingPage>
      <HeaderSkeleton context />
      <div className="grid grid-cols-1 gap-6 @4xl:grid-cols-[1.6fr_1fr]">
        <div className="grid grid-cols-1 content-start gap-6">
          <CardSkeleton title>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
