import { Skeleton } from '@/components/ui/skeleton';

export default function ProductDetailLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Skeleton className="h-4 w-64 mb-6" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
        <div className="flex flex-col md:flex-row-reverse gap-4">
          <Skeleton className="aspect-[4/5] w-full flex-1 rounded-2xl border border-border" />
          <div className="flex md:flex-col gap-3 md:w-20">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="aspect-square w-20 md:w-full rounded-md border border-border" />
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <div className="space-y-2.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-8 w-4/5" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-8 w-36" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <div className="space-y-3 pt-2">
            <Skeleton className="h-4 w-24" />
            <div className="flex gap-2.5">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} variant="circular" className="h-9 w-9" />
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Skeleton className="h-12 w-36 rounded-lg" />
            <Skeleton className="h-12 flex-1 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
