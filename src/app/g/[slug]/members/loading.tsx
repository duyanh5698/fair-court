import { CardSkeleton, HeaderSkeleton, LoadingPage, RowsSkeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <LoadingPage>
      <HeaderSkeleton />
      <CardSkeleton title>
        <RowsSkeleton rows={12} avatar className="@5xl:grid-cols-2 @5xl:gap-x-10 @[88rem]:grid-cols-3" />
      </CardSkeleton>
    </LoadingPage>
  );
}
