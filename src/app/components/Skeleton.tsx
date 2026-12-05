type SkeletonProps = {
  className?: string;
};

export function Spinner({ className = "" }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent align-[-0.15em] ${className}`}
    />
  );
}

export function RouteLoading({ label = "Loading" }: { label?: string }) {
  return (
    <main role="status" aria-live="polite" className="mx-auto min-h-[60vh] max-w-7xl px-5 py-12 sm:px-8">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="mb-8 h-9 w-48 animate-pulse rounded-lg bg-[var(--surface-page)] opacity-60" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} aria-hidden="true" className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-page)] p-5">
            <div className="mb-5 h-40 animate-pulse rounded-xl bg-current opacity-[.08]" />
            <div className="mb-3 h-5 w-2/3 animate-pulse rounded bg-current opacity-[.08]" />
            <div className="mb-6 h-4 w-1/2 animate-pulse rounded bg-current opacity-[.08]" />
            <div className="h-10 animate-pulse rounded-lg bg-current opacity-[.08]" />
          </div>
        ))}
      </div>
    </main>
  );
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-white/10 ${className}`} />;
}

export function TurfCardSkeleton() {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-2xl border border-white/10 bg-white/[.04]">
      <Skeleton className="h-48 rounded-none" />
      <div className="space-y-5 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-3"><Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-1/2" /></div>
          <Skeleton className="h-7 w-20" />
        </div>
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-11 w-full" />
      </div>
    </div>
  );
}

export function BookingCardSkeleton() {
  return (
    <div aria-hidden="true" className="rounded-xl border border-white/10 bg-white/[.04] p-5 sm:p-6">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex-1 space-y-3"><Skeleton className="h-6 w-2/3" /><Skeleton className="h-4 w-1/2" /><div className="flex gap-2"><Skeleton className="h-7 w-24" /><Skeleton className="h-7 w-20" /></div></div>
        <div className="space-y-3 md:w-40"><Skeleton className="h-7 w-24" /><Skeleton className="h-10 w-full" /></div>
      </div>
    </div>
  );
}
