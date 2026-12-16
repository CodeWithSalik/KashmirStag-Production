import { Skeleton } from '@/components/ui/skeleton';

export default function CheckoutLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Skeleton className="h-10 w-80 max-w-full mx-auto mb-8 rounded-full" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <Skeleton className="h-56 w-full rounded-xl border border-border" />
          <Skeleton className="h-48 w-full rounded-xl border border-border" />
        </div>
        <div className="lg:col-span-5">
          <Skeleton className="h-80 w-full rounded-xl border border-border" />
        </div>
      </div>
    </div>
  );
}
