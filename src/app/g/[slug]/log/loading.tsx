import { CardSkeleton, HeaderSkeleton, LoadingPage, RowsSkeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <LoadingPage>
      <HeaderSkeleton />
      <CardSkeleton title>
        <RowsSkeleton rows={10} />
      </CardSkeleton>
    </LoadingPage>
  );
}
