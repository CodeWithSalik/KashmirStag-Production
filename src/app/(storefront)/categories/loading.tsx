import { Skeleton } from '@/components/ui/skeleton';

export default function CategoriesLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Skeleton className="h-4 w-40 mb-6" />
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <Skeleton className="h-4 w-28 mx-auto" />
        <Skeleton className="h-9 w-64 mx-auto" />
        <Skeleton className="h-4 w-96 max-w-full mx-auto" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-72 w-full rounded-xl border border-border" />
        ))}
      </div>
    </div>
  );
}
