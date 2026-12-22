import { CardSkeleton, HeaderSkeleton, LoadingPage, RowsSkeleton } from "@/components/skeleton";

export default function Loading() {
  return (
    <LoadingPage>
      <HeaderSkeleton />
      <CardSkeleton title>
        <RowsSkeleton rows={8} avatar />
      </CardSkeleton>
    </LoadingPage>
  );
}
