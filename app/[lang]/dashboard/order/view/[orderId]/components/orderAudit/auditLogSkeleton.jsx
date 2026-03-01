function AuditLogSkeleton () {
  return (
     <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-700/40 dark:bg-slate-950/25 p-3">
    <div className="flex items-center justify-between gap-2">
      <div className="h-5 w-20 rounded-full bg-slate-200/70 dark:bg-slate-700/50 animate-pulse" />
      <div className="h-4 w-28 rounded bg-slate-200/70 dark:bg-slate-700/50 animate-pulse" />
    </div>

    <div className="mt-2 flex items-center justify-between">
      <div className="h-4 w-40 rounded bg-slate-200/70 dark:bg-slate-700/50 animate-pulse" />
      <div className="h-7 w-7 rounded bg-slate-200/70 dark:bg-slate-700/50 animate-pulse" />
    </div>

    <div className="my-2 h-px w-full bg-slate-200/60 dark:bg-slate-700/40" />

    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
      <div className="rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700/40 dark:bg-black/15 p-2">
        <div className="h-3 w-10 rounded bg-slate-200/70 dark:bg-slate-700/50 animate-pulse mb-2" />
        <div className="space-y-2">
          <div className="h-3 w-full rounded bg-slate-200/70 dark:bg-slate-700/50 animate-pulse" />
          <div className="h-3 w-5/6 rounded bg-slate-200/70 dark:bg-slate-700/50 animate-pulse" />
          <div className="h-3 w-2/3 rounded bg-slate-200/70 dark:bg-slate-700/50 animate-pulse" />
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700/40 dark:bg-black/15 p-2">
        <div className="h-3 w-10 rounded bg-slate-200/70 dark:bg-slate-700/50 animate-pulse mb-2" />
        <div className="space-y-2">
          <div className="h-3 w-full rounded bg-slate-200/70 dark:bg-slate-700/50 animate-pulse" />
          <div className="h-3 w-5/6 rounded bg-slate-200/70 dark:bg-slate-700/50 animate-pulse" />
          <div className="h-3 w-2/3 rounded bg-slate-200/70 dark:bg-slate-700/50 animate-pulse" />
        </div>
      </div>
    </div>

    <div className="mt-2 h-4 w-20 rounded bg-slate-200/70 dark:bg-slate-700/50 animate-pulse" />
  </div>

  )
}

export default AuditLogSkeleton 