"use client"
import React, { useMemo } from "react";

function formatNumber(n) {
  const x = Number(n ?? 0);
  return x.toLocaleString("en-US", { maximumFractionDigits: 3 });
}

function KpiTile({ icon, label, value, sub, className = "" }) {
  return (
    <div className={`rounded-xl border p-3 flex items-start gap-3 ${className}`}>
      <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg border">
        {icon}
      </div>

      <div className="min-w-0">
        <div className="text-xs">{label}</div>
        <div className="text-lg font-semibold leading-tight break-words">{value}</div>
        {sub ? <div className="text-xs mt-1">{sub}</div> : null}
      </div>
    </div>
  );
}

export default function ReportKpiRow({
  tiles = [],
}) {
  const safeTiles = useMemo(() => tiles.filter(Boolean), [tiles]);

  return (
    <div className="mb-3 space-y-3">
      <div className="flex flex-wrap gap-3">
        {safeTiles.map((tile, i) => (
          <KpiTile
            key={tile.key || i}
            className={tile.className || "flex-1 min-w-[240px]"}
            icon={tile.icon}
            label={tile.label}
            value={tile.value}
            sub={tile.sub}
          />
        ))}
      </div>
    </div>
  );
}

export { formatNumber };