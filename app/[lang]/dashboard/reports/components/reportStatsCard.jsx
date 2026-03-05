import React, { useMemo } from "react";

function formatNumber(n) {
  const x = Number(n ?? 0);
  return x.toLocaleString("en-US", { maximumFractionDigits: 3 });
}

function getItemName(row) {
  return row?.item_name_ar || row?.item_name_en || "-";
}

export default function ReportKpiRow({ data, pageSize = 10 }) {
  const stats = useMemo(() => {
    const items = data?.items ?? [];
    const grandTotal = Number(data?.grand_total_sales ?? 0);

    const sumSold = items.reduce((acc, r) => acc + Number(r?.total_sold ?? 0), 0);
    const sumSales = items.reduce((acc, r) => acc + Number(r?.total_sales ?? 0), 0);

    const weightedUnitPrice =
      sumSold > 0
        ? items.reduce(
            (acc, r) =>
              acc + Number(r?.unit_price ?? 0) * Number(r?.total_sold ?? 0),
            0
          ) / sumSold
        : 0;

    const topBySales = [...items].sort(
      (a, b) => Number(b?.total_sales ?? 0) - Number(a?.total_sales ?? 0)
    )[0];

    const totalCount = Number(data?.total_count ?? items.length);

    return {
      totalCount,
      itemsShown: `${Math.min(items.length, pageSize)} / ${totalCount || items.length}`,
      grandTotal,
      pageSumSold: sumSold,
      pageSumSales: sumSales,
      avgUnitPrice: weightedUnitPrice,
      topItemName: getItemName(topBySales),
      topItemSales: Number(topBySales?.total_sales ?? 0),
    };
  }, [data, pageSize]);

  return (
    <div className="mb-3 space-y-3">
      {/* ✅ صف واحد + wrap */}
      <div className="flex flex-wrap gap-3">
        <KpiTile
          className="flex-1 min-w-[240px]"
          icon="💰"
          label="Grand total sales"
          value={`${formatNumber(stats.grandTotal)} EGP`}
        />

        <KpiTile
          className="flex-1 min-w-[240px]"
          icon="🧾"
          label="Total items"
          value={`${stats.totalCount}`}
          sub={`Items shown: ${stats.itemsShown}`}
        />

        <KpiTile
          className="flex-1 min-w-[240px]"
          icon="📦"
          label="Sold (this page)"
          value={formatNumber(stats.pageSumSold)}
        />

        <KpiTile
          className="flex-1 min-w-[240px]"
          icon="📈"
          label="Sales (this page)"
          value={`${formatNumber(stats.pageSumSales)} EGP`}
        />

        <KpiTile
          className="flex-1 min-w-[240px]"
          icon="🧮"
          label="Avg unit price"
          value={`${formatNumber(stats.avgUnitPrice)} EGP`}
        />

        <KpiTile
          className="flex-[2] min-w-[320px]"
          icon="⭐"
          label="Top item (by sales)"
          value={`${stats.topItemName} (${formatNumber(stats.topItemSales)} EGP)`}
        />
      </div>
    </div>
  );
}

function KpiTile({ icon, label, value, sub, className = "" }) {
  return (
    <div className={`rounded-xl border p-3 flex items-start gap-3 ${className}`}>
      <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg border">
        {icon}
      </div>

      <div className="min-w-0">
        {/* ✅ بدون أي text لون */}
        <div className="text-xs">{label}</div>
        <div className="text-lg font-semibold leading-tight break-words">{value}</div>
        {sub ? <div className="text-xs mt-1">{sub}</div> : null}
      </div>
    </div>
  );
}