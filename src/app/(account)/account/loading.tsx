import { Skeleton } from '@/components/ui/skeleton';

export default function AccountLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Skeleton className="h-8 w-52" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Skeleton className="h-36 w-full rounded-xl border border-border" />
        <Skeleton className="h-36 w-full rounded-xl border border-border md:col-span-2" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl border border-border" />
    </div>
  );
}
