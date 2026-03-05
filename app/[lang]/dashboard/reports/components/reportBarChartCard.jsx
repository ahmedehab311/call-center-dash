// // import React, { useMemo } from "react";
// // import { Card } from "@/components/ui/card";
// // import {
// //   BarChart,
// //   Bar,
// //   XAxis,
// //   YAxis,
// //   Tooltip,
// //   ResponsiveContainer,
// // } from "recharts";

// // function getItemName(row) {
// //   return row?.item_name_ar || row?.item_name_en || "-";
// // }

// // export default function ReportBarChartCard({
// //   data,
// //   title = "Sales by item (current page)",
// // }) {
// //   const chartData = useMemo(() => {
// //     const items = data?.items ?? [];
// //     return items.map((r) => ({
// //       name: getItemName(r),
// //       total_sales: Number(r?.total_sales ?? 0),
// //       total_sold: Number(r?.total_sold ?? 0),
// //     }));
// //   }, [data]);

// //   return (
// //     <Card className="p-3">
// //       <div className="font-medium mb-2">{title}</div>
// //       <div style={{ width: "100%", height: 260 }}>
// //         <ResponsiveContainer>
// //           <BarChart data={chartData}>
// //             <XAxis dataKey="name" hide />
// //             <YAxis />
// //             <Tooltip />
// //             <Bar dataKey="total_sales" />
// //           </BarChart>
// //         </ResponsiveContainer>
// //       </div>
// //       <div className="text-xs text-gray-500 mt-2">
// //         * Showing current page items
// //       </div>
// //     </Card>
// //   );
// // }
// import React, { useMemo } from "react";
// import { Card } from "@/components/ui/card";
// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   Tooltip,
//   ResponsiveContainer,
// } from "recharts";

// function getItemName(row) {
//   return row?.item_name_ar || row?.item_name_en || "-";
// }

// function trimLabel(s, n = 16) {
//   if (!s) return "-";
//   return s.length > n ? s.slice(0, n) + "…" : s;
// }

// export default function ReportHorizontalBarChartCard({
//   data,
//   title = "Quantity Sold",
//   metric = "total_sold",
//   height = 300,
// }) {
//   const chartData = useMemo(() => {
//     const items = data?.items ?? [];
//     return items.map((r) => ({
//       name: trimLabel(getItemName(r), 22),
//       fullName: getItemName(r),
//       value: Number(r?.[metric] ?? 0),
//     }));
//   }, [data, metric]);

//   return (
//     <Card className="p-3">
//       <div className="font-medium mb-2">{title}</div>

//       <div style={{ width: "100%", height }}>
//         <ResponsiveContainer>
//           <BarChart
//             data={chartData}
//             layout="vertical"
//             margin={{ top: 10, right: 15, left: 10, bottom: 0 }}
//           >
//             <XAxis type="number" />
//             <YAxis type="category" dataKey="name" width={120} />
//             <Tooltip
//               formatter={(v) => [v, metric === "total_sales" ? "Total Sales" : "Qty Sold"]}
//               labelFormatter={(label, payload) =>
//                 payload?.[0]?.payload?.fullName || label
//               }
//             />
//             <Bar dataKey="value" fill="hsl(var(--primary))" radius={[8, 8, 8, 8]} />
//           </BarChart>
//         </ResponsiveContainer>
//       </div>

//       <div className="text-xs  mt-2">
//         * Showing current page items
//       </div>
//     </Card>
//   );
// }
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

function getItemName(row) {
  return row?.item_name_ar || row?.item_name_en || "-";
}

function trimLabel(s, n = 16) {
  if (!s) return "-";
  return s.length > n ? s.slice(0, n) + "…" : s;
}

export default function ReportHorizontalBarChartCard({
  data,
  title = "Quantity Sold",
  metric = "total_sold",
  height = 300,
}) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // ✅ لون واضح للـ labels
  const axisColor = isDark ? "#FFFFFF" : "#000000";

  const chartData = useMemo(() => {
    const items = data?.items ?? [];
    return items.map((r) => ({
      name: trimLabel(getItemName(r), 22),
      fullName: getItemName(r),
      value: Number(r?.[metric] ?? 0),
    }));
  }, [data, metric]);

  return (
    <Card className="p-3">
      <div className="font-medium mb-2">{title}</div>

      <div style={{ width: "100%", height }}>
        <ResponsiveContainer>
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
              formatter={(v) => [v, metric === "total_sales" ? "Total Sales" : "Qty Sold"]}
              labelFormatter={(label, payload) =>
                payload?.[0]?.payload?.fullName || label
              }
            />
            <Bar dataKey="value" fill="hsl(var(--primary))" radius={[8, 8, 8, 8]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ✅ بدون جراي */}
      <div className="text-xs mt-2">
        * Showing top items
      </div>
    </Card>
  );
}