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
import { useTheme } from "next-themes";

function trimLabel(s, n = 16) {
  if (!s) return "-";
  return s.length > n ? s.slice(0, n) + "…" : s;
}

export default function ReportHorizontalBarChartCard({
  data,
  title = "Chart",
  metric = "value",
  height = 300,
  itemsKey = "items",
  labelKey = null,
  getLabel = null,
  tooltipLabel = null,
  valueLabel = "Value",
  footer = "* Showing top items",
}) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const axisColor = isDark ? "#FFFFFF" : "#000000";

  const chartData = useMemo(() => {
    const items = data?.[itemsKey] ?? [];

    return items.map((row) => {
      const resolvedLabel =
        typeof getLabel === "function"
          ? getLabel(row)
          : labelKey
            ? row?.[labelKey]
            : row?.item_name_ar || row?.item_name_en || "-";

      return {
        name: trimLabel(resolvedLabel, 22),
        fullName: resolvedLabel || "-",
        value: Number(row?.[metric] ?? 0),
      };
    });
  }, [data, itemsKey, labelKey, getLabel, metric]);

  return (
    <Card className="p-3 h-full flex flex-col">
      <div className="font-medium mb-2 shrink-0">{title}</div>

      <div className="w-full flex-1 min-h-0" style={{ minHeight: height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 10, right: 15, left: 10, bottom: 0 }}
          >
            <XAxis
              type="number"
              tick={{ fill: axisColor }}
              axisLine={{ stroke: axisColor, opacity: 0.4 }}
              tickLine={{ stroke: axisColor, opacity: 0.4 }}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={140}
              tick={{ fill: axisColor }}
              axisLine={{ stroke: axisColor, opacity: 0.4 }}
              tickLine={{ stroke: axisColor, opacity: 0.4 }}
            />
            <Tooltip
              formatter={(v) => [
                Number(v ?? 0).toLocaleString("de-DE", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }),
                valueLabel,
              ]}
              labelFormatter={(label, payload) =>
                payload?.[0]?.payload?.fullName || tooltipLabel || label
              }
            />
            <Bar
              dataKey="value"
              fill="hsl(var(--primary))"
              radius={[8, 8, 8, 8]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="text-xs mt-2 shrink-0">{footer}</div>
    </Card>
  );
}