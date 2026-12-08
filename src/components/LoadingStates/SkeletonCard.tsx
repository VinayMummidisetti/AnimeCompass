export function SkeletonCard() {
  return (
    <div className="glass-card rounded-2xl overflow-hidden animate-pulse">
      <div className="aspect-[3/4] bg-slate-800/70" />
      <div className="p-3.5 space-y-2.5">
        <div className="h-4 bg-slate-800 rounded w-4/5" />
        <div className="h-3 bg-slate-800/80 rounded w-1/2" />
        <div className="flex gap-1.5 pt-1">
          <div className="h-5 bg-slate-800 rounded-full w-14" />
          <div className="h-5 bg-slate-800 rounded-full w-16" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
