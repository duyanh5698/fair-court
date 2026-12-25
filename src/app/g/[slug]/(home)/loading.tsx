import { cardGrid } from "@/components/fc/stat-card";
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
        <div className={cardGrid}>
          <StatSkeleton />
          <StatSkeleton />
        </div>
      </div>
    </LoadingPage>
  );
}
