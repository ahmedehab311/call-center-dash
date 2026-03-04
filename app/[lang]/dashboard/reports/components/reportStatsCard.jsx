import React, { useMemo } from "react";
import { Card } from "@/components/ui/card";

function formatMoney(n) {
  const x = Number(n ?? 0);
  return x.toLocaleString("en-US");
}

function getItemName(row) {
  return row?.item_name_ar || row?.item_name_en || "-";
}

export default function ReportStatsCard({ data, title = "Quick stats" }) {
  const stats = useMemo(() => {
    const items = data?.items ?? [];
    const grandTotal = Number(data?.grand_total_sales ?? 0);

    const sumSold = items.reduce((acc, r) => acc + Number(r?.total_sold ?? 0), 0);
    const sumSales = items.reduce((acc, r) => acc + Number(r?.total_sales ?? 0), 0);

    // weighted avg unit price (بالعدد)
    const weightedUnitPrice =
      sumSold > 0
        ? items.reduce((acc, r) => acc + Number(r?.unit_price ?? 0) * Number(r?.total_sold ?? 0), 0) / sumSold
        : 0;

    const topBySales = [...items].sort((a, b) => Number(b?.total_sales ?? 0) - Number(a?.total_sales ?? 0))[0];

    return {
      grandTotal,
      totalCount: Number(data?.total_count ?? 0),
      pageSumSales: sumSales,
      pageSumSold: sumSold,
      avgUnitPrice: weightedUnitPrice,
      topItemName: getItemName(topBySales),
      topItemSales: Number(topBySales?.total_sales ?? 0),
    };
  }, [data]);

  return (
    <Card className="p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="font-medium">{title}</div>
        <div className="text-xs text-gray-500">
          Total items: {stats.totalCount}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <Kpi label="Grand total sales" value={formatMoney(stats.grandTotal)} />
        <Kpi label="Sold (this page)" value={formatMoney(stats.pageSumSold)} />
        <Kpi label="Sales (this page)" value={formatMoney(stats.pageSumSales)} />
        <Kpi label="Avg unit price" value={formatMoney(stats.avgUnitPrice)} />
      </div>

      <div className="mt-3 text-sm text-gray-700">
        Top item (by sales): <span className="font-medium">{stats.topItemName}</span>{" "}
        <span className="text-gray-500">({formatMoney(stats.topItemSales)})</span>
      </div>
    </Card>
  );
}

function Kpi({ label, value }) {
  return (
    <div className="border rounded p-2">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  );
}