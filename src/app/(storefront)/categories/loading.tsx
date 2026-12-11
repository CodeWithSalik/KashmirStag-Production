export default function CategoriesLoading() {
  return (
    <div className="container mx-auto px-4 py-8 animate-pulse">
      <div className="h-4 w-40 rounded bg-surface-secondary mb-6" />
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <div className="h-9 w-64 mx-auto rounded bg-surface-secondary" />
        <div className="h-4 w-96 max-w-full mx-auto rounded bg-surface-secondary" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-72 rounded-xl bg-surface-secondary border border-border" />
        ))}
      </div>
    </div>
  );
}
