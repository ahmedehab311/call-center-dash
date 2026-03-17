import React from "react";

function AgentLeaderboardCard({
  items = [],
  title = "Agent leaderboard",
  subtitle = "Sorted by performance score",
  getName = (item) => item?.agent_name || "-",
}) {
  const sorted = [...items].sort(
    (a, b) => Number(b?.performance_score ?? 0) - Number(a?.performance_score ?? 0)
  );

  const topScore = Number(sorted[0]?.performance_score ?? 0);

  const getProgress = (score) => {
    const s = Number(score ?? 0);
    if (topScore <= 0) return 0;
    return Math.max(6, (s / topScore) * 100);
  };

  return (
    <div className="rounded-2xl border p-4">
      <div className="mb-4">
        <h3 className="text-base font-semibold">{title}</h3>
        <p className="text-sm opacity-70">{subtitle}</p>
      </div>

      <div className="space-y-3">
        {sorted.map((item, index) => {
          const created = Number(item?.orders_created ?? 0);
          const updated = Number(item?.orders_updated ?? 0);
          const involved = Number(item?.total_orders_involved ?? 0);
          const score = Number(item?.performance_score ?? 0);
          const progress = getProgress(score);

          return (
            <div key={`${getName(item)}-${index}`} className="rounded-xl border p-3">
              <div className="mb-2 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-violet-500 px-2 text-xs font-bold text-white">
                      #{index + 1}
                    </span>
                    <span className="font-medium">{getName(item)}</span>
                  </div>

                  <div className="mt-1 text-xs opacity-70">
                    Involved in {involved} orders
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm opacity-70">Score</div>
                  <div className="text-lg font-bold">{score.toFixed(1)}</div>
                </div>
              </div>

              <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-sm">
                <div className="rounded-xl bg-emerald-500/10 p-2">
                  <div className="text-xs opacity-70">Created</div>
                  <div className="font-semibold text-emerald-600">{created}</div>
                </div>

                <div className="rounded-xl bg-amber-500/10 p-2">
                  <div className="text-xs opacity-70">Updated</div>
                  <div className="font-semibold text-amber-600">{updated}</div>
                </div>

                <div className="rounded-xl bg-sky-500/10 p-2">
                  <div className="text-xs opacity-70">Total involved</div>
                  <div className="font-semibold text-sky-600">{involved}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AgentLeaderboardCard;