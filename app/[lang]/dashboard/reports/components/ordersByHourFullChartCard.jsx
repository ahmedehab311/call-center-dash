"use client";
import React, { useMemo } from "react";
import { Card } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
  LabelList,
} from "recharts";
import { useTheme } from "next-themes";
import { useAppSettings } from "@/provider/appSettingsProvider";
export default function OrdersByHourFullChartCard({
  data,
  title = "Orders by hour",
  height = 320,
}) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const axisColor = isDark ? "#FFFFFF" : "#000000";
  const axisTextColor = isDark ? "#E5E7EB" : "#0F172A";
  const axisLineColor = isDark ? "rgba(226,232,240,0.35)" : "rgba(15,23,42,0.35)";
  const tooltipBg = isDark ? "#0F172A" : "#FFFFFF";
  const tooltipBorder = isDark ? "#334155" : "#E2E8F0";
  const tooltipText = isDark ? "#F8FAFC" : "#0F172A";
  const chartData = useMemo(() => {
    const items = data?.items ?? [];

    return items.map((row) => ({
      hour: Number(row?.hour ?? 0),
      display_hour: row?.display_hour || "--:--",
      time_range: row?.time_range || "-",
      orders_count: Number(row?.orders_count ?? 0),
      total_sales: Number(row?.total_sales ?? 0),
      percentage_of_total: Number(row?.percentage_of_total ?? 0),
      isPeak:
        Number(row?.hour) === Number(data?.peakHour) &&
        (data?.peakHour === 0 || data?.peakHour),
      isLowest:
        Number(row?.hour) === Number(data?.lowestHour) &&
        (data?.lowestHour === 0 || data?.lowestHour),
    }));
  }, [data]);
  const {
        formatNumber,
        formatMoney,
        formatPercent,
    } = useAppSettings();
  return (
    <Card className="p-4">
      <div className="mb-1 text-base font-semibold">{title}</div>
      <div className="mb-3 text-xs text-muted-foreground">
        Each bar represents orders count for its hour.
      </div>

      <div style={{ width: "100%", height }}>
        <ResponsiveContainer>
          <BarChart
            data={chartData}
            margin={{ top: 18, right: 16, left: 4, bottom: 8 }}
            barCategoryGap="20%"
          >
            <CartesianGrid vertical={false} strokeOpacity={0.12} />

            <XAxis
              dataKey="display_hour"
              interval={0}
              tick={{ fill: axisColor, fontSize: 11 }}
              axisLine={{ stroke: axisColor, opacity: 0.35 }}
              tickLine={false}
            />

            <YAxis
              allowDecimals={false}
              tick={{ fill: axisColor, fontSize: 11 }}
              axisLine={{ stroke: axisColor, opacity: 0.35 }}
              tickLine={{ stroke: axisColor, opacity: 0.35 }}
              width={35}
            />

            <Tooltip
              cursor={{
                fill: isDark
                  ? "rgba(99, 102, 241, 0.12)"
                  : "rgba(99, 102, 241, 0.08)",
              }}
              contentStyle={{
                backgroundColor: tooltipBg,
                border: `1px solid ${tooltipBorder}`,
                borderRadius: "16px",
                color: tooltipText,
              }}
              labelStyle={{
                color: tooltipText,
                fontWeight: 700,
              }}
              itemStyle={{
                color: tooltipText,
              }}
              wrapperStyle={{
                outline: "none",
              }}
              labelFormatter={(label, payload) =>
                payload?.[0]?.payload?.time_range || label
              }
              formatter={(value, name, ctx) => {
                const row = ctx?.payload;
                return [
                  <>
                    <div>Hour: {row?.display_hour || "-"}</div>
                    <div>Orders: {Number(row?.orders_count ?? 0)}</div>
                    <div>Sales: {formatMoney(row?.total_sales)}</div>
                    <div>% of total: {formatPercent(row?.percentage_of_total)}</div>
                  </>,
                  "Details",
                ];
              }}
            />

            <Bar dataKey="orders_count" radius={[8, 8, 0, 0]} maxBarSize={34}>
              <LabelList
                dataKey="orders_count"
                position="top"
                style={{
                  fill: axisColor,
                  fontSize: 11,
                  fontWeight: 600,
                }}
              />

              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={
                    entry.isPeak
                      ? "hsl(var(--primary))"
                      : entry.isLowest
                        ? "hsl(var(--muted-foreground))"
                        : "hsl(var(--primary) / 0.8)"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <div>Peak hour is highlighted with stronger color.</div>
        <div>Lowest hour is highlighted with muted color.</div>
      </div>
    </Card>
  );
}