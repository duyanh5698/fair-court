import { HeaderSkeleton, LoadingPage, Skeleton, StatSkeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <LoadingPage>
      <HeaderSkeleton />
      <Skeleton className="h-17 rounded-2xl" />
      <div>
        <div className="mb-4 border-b border-dashed border-input pb-3">
          <Skeleton className="h-6 w-28" />
        </div>
        <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
          <StatSkeleton />
          <StatSkeleton />
        </div>
      </div>
    </LoadingPage>
  );
}
