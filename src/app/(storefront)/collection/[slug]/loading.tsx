export default function CollectionLoading() {
  return (
    <div className="container mx-auto px-4 py-8 animate-pulse">
      <div className="h-4 w-56 rounded bg-surface-secondary mb-6" />
      <div className="mb-8 space-y-2">
        <div className="h-8 w-72 rounded bg-surface-secondary" />
        <div className="h-4 w-96 max-w-full rounded bg-surface-secondary" />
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
  );
}
