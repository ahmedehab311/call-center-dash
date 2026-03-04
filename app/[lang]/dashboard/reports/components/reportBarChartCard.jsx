import React, { useMemo } from "react";
import { Card } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function getItemName(row) {
  return row?.item_name_ar || row?.item_name_en || "-";
}

export default function ReportBarChartCard({
  data,
  title = "Sales by item (current page)",
}) {
  const chartData = useMemo(() => {
    const items = data?.items ?? [];
    return items.map((r) => ({
      name: getItemName(r),
      total_sales: Number(r?.total_sales ?? 0),
      total_sold: Number(r?.total_sold ?? 0),
    }));
  }, [data]);

  return (
    <Card className="p-3">
      <div className="font-medium mb-2">{title}</div>
      <div style={{ width: "100%", height: 260 }}>
        <ResponsiveContainer>
          <BarChart data={chartData}>
            <XAxis dataKey="name" hide />
            <YAxis />
            <Tooltip />
            <Bar dataKey="total_sales" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="text-xs text-gray-500 mt-2">
        * Showing current page items
      </div>
    </Card>
  );
}