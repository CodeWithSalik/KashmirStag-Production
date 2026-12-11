export default function ShopLoading() {
  return (
    <div className="container mx-auto px-4 py-8 animate-pulse">
      <div className="h-4 w-36 rounded bg-surface-secondary mb-6" />
      <div className="flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-64 shrink-0 space-y-4">
          <div className="h-64 rounded-xl bg-surface-secondary border border-border" />
        </aside>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <div className="h-8 w-44 rounded bg-surface-secondary" />
            <div className="h-9 w-36 rounded bg-surface-secondary" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-2.5">
                <div className="aspect-square rounded-lg bg-surface-secondary border border-border" />
                <div className="h-4 w-3/4 rounded bg-surface-secondary" />
                <div className="h-4 w-1/3 rounded bg-surface-secondary" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
