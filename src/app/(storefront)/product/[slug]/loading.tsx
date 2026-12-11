export default function ProductDetailLoading() {
  return (
    <div className="container mx-auto px-4 py-8 animate-pulse">
      <div className="h-4 w-64 rounded bg-surface-secondary mb-6" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
        <div className="flex flex-col md:flex-row-reverse gap-4">
          <div className="aspect-square w-full flex-1 rounded-2xl bg-surface-secondary border border-border" />
          <div className="flex md:flex-col gap-3 md:w-24">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="aspect-square w-20 md:w-full rounded-md bg-surface-secondary border border-border" />
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="h-8 w-4/5 rounded bg-surface-secondary" />
            <div className="h-4 w-32 rounded bg-surface-secondary" />
          </div>
          <div className="h-7 w-28 rounded bg-surface-secondary" />
          <div className="space-y-2">
            <div className="h-4 w-full rounded bg-surface-secondary" />
            <div className="h-4 w-5/6 rounded bg-surface-secondary" />
            <div className="h-4 w-2/3 rounded bg-surface-secondary" />
          </div>
          <div className="space-y-3 pt-2">
            <div className="h-4 w-24 rounded bg-surface-secondary" />
            <div className="flex gap-2.5">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-8 w-8 rounded-full bg-surface-secondary" />
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <div className="h-12 w-36 rounded-lg bg-surface-secondary" />
            <div className="h-12 flex-1 rounded-lg bg-surface-secondary" />
          </div>
        </div>
      </div>
    </div>
  );
}
