import { HeaderSkeleton, LoadingPage, Skeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <LoadingPage>
      <HeaderSkeleton />
      <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-44 rounded-3xl" />
        ))}
      </div>
    </LoadingPage>
  );
}
