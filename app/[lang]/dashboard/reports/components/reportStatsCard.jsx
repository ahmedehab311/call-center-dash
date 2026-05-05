"use client";
import React, { useMemo } from "react";
import { TrendingDown } from "lucide-react";

function formatNumber(n) {
  const x = Number(n ?? 0);
  return x.toLocaleString("en-US", { maximumFractionDigits: 3 });
}

function parseNumericValue(value) {
  if (typeof value === "number") return value;

  if (typeof value === "string") {
    const trimmed = value.trim();

    const numericLike = /^[-+]?\s*[\d,]+(\.\d+)?\s*(%|EGP|جنيه)?$/i;

    if (!numericLike.test(trimmed)) {
      return null;
    }

    const cleaned = trimmed
      .replace(/,/g, "")
      .replace(/[^\d+-.]/g, "");

    const parsed = Number(cleaned);
    return Number.isNaN(parsed) ? null : parsed;
  }

  return null;
}
function isNegativeValue(value) {
  const parsed = parseNumericValue(value);
  return parsed !== null && parsed < 0;
}

function KpiTile({ icon, label, value, sub, className = "" }) {
  const parsedValue = parseNumericValue(value);
  const parsedSub = parseNumericValue(sub);

  // لو value مش رقمي، جرّب sub
  const isNegative =
    (parsedValue !== null && parsedValue < 0) ||
    (parsedValue === null && parsedSub !== null && parsedSub < 0);

  return (
    <div className={`rounded-xl border p-3 flex items-start gap-3 ${className}`}>
      <div
        className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg border ${isNegative ? "text-red-600 " : ""
          }`}
      >
        {isNegative ? <TrendingDown className="w-5 h-5" /> : icon}
      </div>

      <div className="min-w-0">
        <div className="text-xs">{label}</div>

        <div
          className={`text-lg font-semibold leading-tight break-words ${parsedValue !== null && parsedValue < 0 ? "text-red-600" : ""
            }`}
        >
          {value}
        </div>

        {sub ? (
          <div
            className={`text-xs mt-1 ${parsedValue === null && parsedSub !== null && parsedSub < 0
                ? "text-red-600"
                : ""
              }`}
          >
            {sub}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function ReportKpiRow({ tiles = [], className = "", fillHeight = false }) {
  const safeTiles = useMemo(() => tiles.filter(Boolean), [tiles]);

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 mb-3 ${fillHeight ? "h-full auto-rows-fr" : ""} ${className}`}>
      {safeTiles.map((tile, i) => (
        <KpiTile
          key={tile.key || i}
          className={`${fillHeight ? "h-full" : ""} ${tile.className || ""}`}
          icon={tile.icon}
          label={tile.label}
          value={tile.value}
          sub={tile.sub}
        />
      ))}
    </div>
  );
}

export { formatNumber };