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
import { useAppSettings } from "@/provider/appSettingsProvider";
import { formatReportValue } from "./utils/formatReportValue";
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
  valueType = "number"
}) {
  const { theme } = useTheme();
  const { formatNumber, formatMoney, formatPercent } = useAppSettings();
  const isDark = theme === "dark";
  const axisTextColor = isDark ? "#E5E7EB" : "#0F172A";
  const axisLineColor = isDark ? "rgba(226,232,240,0.35)" : "rgba(15,23,42,0.35)";
  const tooltipBg = isDark ? "#0F172A" : "#FFFFFF";
  const tooltipBorder = isDark ? "#334155" : "#E2E8F0";
  const tooltipText = isDark ? "#F8FAFC" : "#0F172A";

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
    <Card className="p-3 h-full flex flex-col min-h-[360px]">
      <div className="font-medium mb-2 shrink-0">{title}</div>

      <div className="w-full flex-1 min-h-0" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 10, right: 15, left: 10, bottom: 0 }}
          >
            <XAxis
              type="number"
              angle={-18}
              textAnchor="end"
              interval={0}
              height={56}
              tick={{ fontSize: 11, fill: axisTextColor, fontWeight: 700 }}
              axisLine={{ stroke: axisLineColor }}
              tickLine={{ stroke: axisLineColor }}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={140}
              tick={{ fill: axisTextColor, fontSize: 11, fontWeight: 700 }}
              axisLine={{ stroke: axisLineColor }}
              tickLine={{ stroke: axisLineColor }}
            />
            <Tooltip
              cursor={{ fill: isDark ? "rgba(99, 102, 241, 0.12)" : "rgba(99, 102, 241, 0.08)" }}
              contentStyle={{
                backgroundColor: tooltipBg,
                border: `1px solid ${tooltipBorder}`,
                borderRadius: "16px",
                color: tooltipText,
              }}
              formatter={(v) => [
                formatReportValue(v, valueType, {
                  formatNumber,
                  formatMoney,
                  formatPercent,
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