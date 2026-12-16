import { Skeleton } from '@/components/ui/skeleton';

export default function JournalLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <Skeleton className="h-4 w-44" />
      <div className="space-y-3 max-w-2xl">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-10 w-96 max-w-full" />
        <Skeleton className="h-4 w-full" />
      </div>
      <Skeleton className="h-80 w-full rounded-2xl border border-border" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-80 w-full rounded-2xl border border-border" />
        ))}
      </div>
    </div>
  );
}
