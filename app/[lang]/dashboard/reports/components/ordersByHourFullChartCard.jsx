// "use client";

// import React, { useMemo } from "react";
// import { Card } from "@/components/ui/card";
// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   Tooltip,
//   ResponsiveContainer,
//   CartesianGrid,
//   Cell,
// } from "recharts";
// import { useTheme } from "next-themes";

// function formatMoney(n) {
//   const x = Number(n ?? 0);
//   return `${x.toLocaleString("en-US", {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   })} EGP`;
// }

// function formatPct(n) {
//   return `${Number(n ?? 0).toFixed(2)}%`;
// }

// function HourTick({ x, y, payload }) {
//   const row = payload?.payload;

//   if (!row) return null;

//   return (
//     <g transform={`translate(${x},${y})`}>
//       <text
//         x={0}
//         y={10}
//         textAnchor="middle"
//         fill="currentColor"
//         className="fill-foreground text-[11px]"
//       >
//         <tspan x="0" dy="0">
//           {row.display_hour || "--:--"}
//         </tspan>

//         <tspan x="0" dy="16">
//           O: {Number(row.orders_count ?? 0)}
//         </tspan>

//         <tspan x="0" dy="16">
//           S: {Number(row.total_sales ?? 0).toFixed(2)}
//         </tspan>

//         <tspan x="0" dy="16">
//           P: {Number(row.percentage_of_total ?? 0).toFixed(2)}%
//         </tspan>
//       </text>
//     </g>
//   );
// }

// export default function OrdersByHourFullChartCard({
//   data,
//   title = "Orders by hour",
//   height = 460,
// }) {
//   const { theme } = useTheme();
//   const isDark = theme === "dark";
//   const axisColor = isDark ? "#FFFFFF" : "#000000";

//   const chartData = useMemo(() => {
//     const items = data?.items ?? [];

//     return items.map((row) => ({
//       hour: row?.hour,
//       display_hour: row?.display_hour || "--:--",
//       time_range: row?.time_range || "-",
//       orders_count: Number(row?.orders_count ?? 0),
//       total_sales: Number(row?.total_sales ?? 0),
//       percentage_of_total: Number(row?.percentage_of_total ?? 0),
//       isPeak:
//         Number(row?.hour) === Number(data?.peakHour) &&
//         (data?.peakHour === 0 || data?.peakHour),
//       isLowest:
//         Number(row?.hour) === Number(data?.lowestHour) &&
//         (data?.lowestHour === 0 || data?.lowestHour),
//     }));
//   }, [data]);

//   return (
//     <Card className="p-4">
//       <div className="mb-1 text-base font-semibold">{title}</div>

//       <div className="mb-3 text-xs text-muted-foreground">
//         Each bar = orders count. Under every hour you can see time, orders,
//         sales, and percentage of total.
//       </div>

//       <div className="w-full overflow-x-auto">
//         <div style={{ minWidth: `${Math.max(chartData.length * 95, 1200)}px` }}>
//           <div style={{ width: "100%", height }}>
//             <ResponsiveContainer>
//               <BarChart
//                 data={chartData}
//                 margin={{ top: 16, right: 20, left: 10, bottom: 95 }}
//                 barCategoryGap={10}
//               >
//                 <CartesianGrid vertical={false} strokeOpacity={0.15} />

//                 <XAxis
//                   dataKey="display_hour"
//                   interval={0}
//                   height={92}
//                   tick={<HourTick />}
//                   axisLine={{ stroke: axisColor, opacity: 0.35 }}
//                   tickLine={false}
//                 />

//                 <YAxis
//                   allowDecimals={false}
//                   tick={{ fill: axisColor }}
//                   axisLine={{ stroke: axisColor, opacity: 0.35 }}
//                   tickLine={{ stroke: axisColor, opacity: 0.35 }}
//                 />

//                 <Tooltip
//                   cursor={{ opacity: 0.12 }}
//                   formatter={(value, name, ctx) => {
//                     const row = ctx?.payload;
//                     return [
//                       <>
//                         <div>Orders: {Number(row?.orders_count ?? 0)}</div>
//                         <div>Sales: {formatMoney(row?.total_sales)}</div>
//                         <div>% of total: {formatPct(row?.percentage_of_total)}</div>
//                         <div>Range: {row?.time_range || "-"}</div>
//                       </>,
//                       row?.display_hour || "Hour",
//                     ];
//                   }}
//                   labelFormatter={(label, payload) => {
//                     const row = payload?.[0]?.payload;
//                     return row?.time_range || label;
//                   }}
//                 />

//                 <Bar
//                   dataKey="orders_count"
//                   radius={[8, 8, 0, 0]}
//                   maxBarSize={48}
//                 >
//                   {chartData.map((entry, index) => (
//                     <Cell
//                       key={`cell-${index}`}
//                       fill={
//                         entry.isPeak
//                           ? "hsl(var(--primary))"
//                           : entry.isLowest
//                           ? "hsl(var(--muted-foreground))"
//                           : "hsl(var(--primary) / 0.75)"
//                       }
//                     />
//                   ))}
//                 </Bar>
//               </BarChart>
//             </ResponsiveContainer>
//           </div>
//         </div>
//       </div>

//       <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
//         <div>Peak hour is highlighted with stronger color.</div>
//         <div>Lowest hour is highlighted with muted color.</div>
//       </div>
//     </Card>
//   );
// }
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

function formatMoneyFull(n) {
  const x = Number(n ?? 0);
  return `${x.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} EGP`;
}

function formatPct(n) {
  return `${Number(n ?? 0).toFixed(2)}%`;
}

export default function OrdersByHourFullChartCard({
  data,
  title = "Orders by hour",
  height = 320,
}) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const axisColor = isDark ? "#FFFFFF" : "#000000";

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
              cursor={{ opacity: 0.12 }}
              labelFormatter={(label, payload) =>
                payload?.[0]?.payload?.time_range || label
              }
              formatter={(value, name, ctx) => {
                const row = ctx?.payload;
                return [
                  <>
                    <div>Hour: {row?.display_hour || "-"}</div>
                    <div>Orders: {Number(row?.orders_count ?? 0)}</div>
                    <div>Sales: {formatMoneyFull(row?.total_sales)}</div>
                    <div>% of total: {formatPct(row?.percentage_of_total)}</div>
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