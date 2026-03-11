// "use client";
// import React, { useMemo } from "react";
// import dynamic from "next/dynamic";
// const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

// import { Card } from "@/components/ui/card";
// import { useThemeStore } from "@/store";
// import { useTheme } from "next-themes";
// import { themes } from "@/config/thems";

// function getItemName(row) {
//   return row?.item_name_ar || row?.item_name_en || "-";
// }

// export default function ReportDonutCard({
//   data,
//   title = "Sales distribution (Top 5 + Others)",
//   metric = "total_sales", // أو "total_sold"
//   height = 320,
// }) {
//   const { theme: config, isRtl } = useThemeStore();
//   const { theme: mode } = useTheme();
//   const theme = themes.find((t) => t.name === config);

//   const { labels, series } = useMemo(() => {
//     const items = (data?.items ?? []).map((r) => ({
//       name: getItemName(r),
//       v: Number(r?.[metric] ?? 0),
//     }));

//     const sorted = items.sort((a, b) => b.v - a.v);
//     const top = sorted.slice(0, 5);
//     const rest = sorted.slice(5);

//     const restSum = rest.reduce((acc, x) => acc + x.v, 0);

//     const labels = top.map((x) => x.name);
//     const series = top.map((x) => x.v);

//     if (restSum > 0) {
//       labels.push("Others");
//       series.push(restSum);
//     }

//     // لو مفيش بيانات
//     if (series.length === 0) {
//       return { labels: ["No data"], series: [1] };
//     }

//     return { labels, series };
//   }, [data, metric]);

//   const labelColor = mode === "dark" ? "#fff" : "#000";

//   const options = {
//     chart: { toolbar: { show: false } },
//     labels,
//     dataLabels: {
//       enabled: true,
//       style: { fontSize: "13px", fontWeight: 500, colors: [labelColor] },
//     },
//     stroke: { width: 0 },
//     colors: [
//       `hsl(${theme?.cssVars[mode === "dark" ? "dark" : "light"].primary})`,
//       "#3B82F6",
//       "#EF4444",
//       "#F97400",
//       "#FACC15",
//       "#8B5CF6",
//       "#10B981",
//     ],
//     tooltip: { theme: mode === "dark" ? "dark" : "light" },
//     legend: {
//       position: "bottom",
//       labels: {
//         colors: labelColor,
//       },
//       itemMargin: { horizontal: 10, vertical: 8 },
//       markers: {
//         width: 10,
//         height: 10,
//         radius: 10,
//         offsetX: isRtl ? 5 : -5,
//       },
//     },
//   };

//   return (
//     <Card className="p-3">
//       <div className="font-medium mb-2">{title}</div>
//       <Chart options={options} series={series} type="donut" height={height} width="100%" />
//       <div className="text-xs  mt-2">
//         * Metric: {metric === "total_sales" ? "Total Sales" : "Qty Sold"}
//       </div>
//     </Card>
//   );
// }
"use client";
import React, { useMemo } from "react";
import dynamic from "next/dynamic";
const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

import { Card } from "@/components/ui/card";
import { useThemeStore } from "@/store";
import { useTheme } from "next-themes";
import { themes } from "@/config/thems";

export default function ReportDonutCard({
  data,
  title = "Distribution",
  metric = "value",
  height = 320,
  itemsKey = "items",
  labelKey = null,
  getLabel = null,
  topN = 5,
  othersLabel = "Others",
  footer = null,
}) {
  const { theme: config, isRtl } = useThemeStore();
  const { theme: mode } = useTheme();
  const theme = themes.find((t) => t.name === config);

  const { labels, series } = useMemo(() => {
    const items = (data?.[itemsKey] ?? []).map((row) => {
      const resolvedLabel =
        typeof getLabel === "function"
          ? getLabel(row)
          : labelKey
          ? row?.[labelKey]
          : row?.item_name_ar || row?.item_name_en || "-";

      return {
        name: resolvedLabel || "-",
        v: Number(row?.[metric] ?? 0),
      };
    });

    const sorted = items.sort((a, b) => b.v - a.v);
    const top = sorted.slice(0, topN);
    const rest = sorted.slice(topN);

    const restSum = rest.reduce((acc, x) => acc + x.v, 0);

    const labels = top.map((x) => x.name);
    const series = top.map((x) => x.v);

    if (restSum > 0) {
      labels.push(othersLabel);
      series.push(restSum);
    }

    if (series.length === 0) {
      return { labels: ["No data"], series: [1] };
    }

    return { labels, series };
  }, [data, itemsKey, labelKey, getLabel, metric, topN, othersLabel]);

  const labelColor = mode === "dark" ? "#fff" : "#000";

  const options = {
    chart: { toolbar: { show: false } },
    labels,
    dataLabels: {
      enabled: true,
      style: { fontSize: "13px", fontWeight: 500, colors: [labelColor] },
    },
    stroke: { width: 0 },
    colors: [
      `hsl(${theme?.cssVars[mode === "dark" ? "dark" : "light"].primary})`,
      "#3B82F6",
      "#EF4444",
      "#F97400",
      "#FACC15",
      "#8B5CF6",
      "#10B981",
    ],
    tooltip: { theme: mode === "dark" ? "dark" : "light" },
    legend: {
      position: "bottom",
      labels: { colors: labelColor },
      itemMargin: { horizontal: 10, vertical: 8 },
      markers: {
        width: 10,
        height: 10,
        radius: 10,
        offsetX: isRtl ? 5 : -5,
      },
    },
  };

  return (
    <Card className="p-3">
      <div className="font-medium mb-2">{title}</div>
      <Chart options={options} series={series} type="donut" height={height} width="100%" />
      <div className="text-xs mt-2">
        {footer || `* Metric: ${metric}`}
      </div>
    </Card>
  );
}