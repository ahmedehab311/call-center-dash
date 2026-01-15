function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded bg-gray-200 dark:bg-gray-800 ${className}`} />;
}

export function ItemDialogSkeleton() {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <Skeleton className="h-7 w-56" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-12" />
          <Skeleton className="h-8 w-8" />
        </div>
      </div>

      {/* Description */}
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
      <div className="border-t my-2" />

      {/* Sizes pills */}
      <div className="flex flex-wrap gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-8 w-24" />
        ))}
      </div>

      {/* Groups */}
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="border rounded-lg overflow-hidden">
            <div className="p-3 flex items-center gap-3">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-5 w-6 ml-auto" />
            </div>
            <div className="p-3 flex flex-wrap gap-2">
              {Array.from({ length: 8 }).map((__, j) => (
                <Skeleton key={j} className="h-10 w-32" />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Note */}
      <div className="flex items-center gap-2">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-10 flex-1" />
      </div>

      {/* Footer sticky */}
      <div className="border-t pt-4">
        <div className="flex justify-between items-center">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-5 w-32" />
        </div>
        <div className="flex justify-between items-center mt-3">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-10 w-28" />
        </div>
      </div>
    </div>
  );
}
