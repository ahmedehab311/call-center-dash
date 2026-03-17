// "use client";

// import { useMemo } from "react";
// import {
//     ResponsiveContainer,
//     BarChart,
//     Bar,
//     XAxis,
//     YAxis,
//     CartesianGrid,
//     Tooltip,
//     Legend,
// } from "recharts";

// function ReportGroupedBarChartCard({
//     data,
//     title = "Grouped bar chart",
//     metricA,
//     metricB,
//     metricALabel = "Current",
//     metricBLabel = "Previous",
//     getLabel,
//     footer,
//     height = 320,
//     valueFormatter,
// }) {
//     const items = Array.isArray(data?.items) ? data.items : [];

//     const chartData = useMemo(() => {
//         return items.map((item, index) => ({
//             ...item,
//             label: getLabel ? getLabel(item) : item?.name || item?.label || `Item ${index + 1}`,
//             metricAValue: Number(item?.[metricA] ?? 0),
//             metricBValue: Number(item?.[metricB] ?? 0),
//         }));
//     }, [items, metricA, metricB, getLabel]);

//     const formatValue =
//         typeof valueFormatter === "function"
//             ? valueFormatter
//             : (value) => Number(value ?? 0).toLocaleString("en-US");

//     return (
//         <div className="rounded-2xl border p-4 shadow-sm">
//             <div className="mb-4">
//                 <h3 className="text-base font-semibold">{title}</h3>
//             </div>

//             <div style={{ width: "100%", height }}>
//                 <ResponsiveContainer>
//                     <BarChart
//                         data={chartData}
//                         margin={{ top: 8, right: 16, left: 0, bottom: 28 }}
//                         barGap={8}
//                     >
//                         <defs>
//                             <linearGradient id="groupedBarA" x1="0" y1="0" x2="0" y2="1">
//                                 <stop offset="0%" stopColor="#22c55e" />
//                                 <stop offset="100%" stopColor="#14b8a6" />
//                             </linearGradient>

//                             <linearGradient id="groupedBarB" x1="0" y1="0" x2="0" y2="1">
//                                 <stop offset="0%" stopColor="#8b5cf6" />
//                                 <stop offset="100%" stopColor="#6366f1" />
//                             </linearGradient>
//                         </defs>

//                         <CartesianGrid strokeDasharray="3 3" vertical={false} />
//                         <XAxis
//                             dataKey="label"
//                             angle={-18}
//                             textAnchor="end"
//                             interval={0}
//                             height={56}
//                             tick={{ fontSize: 11 }}
//                         />
//                         <YAxis tickFormatter={(value) => formatValue(value)} />
//                         <Tooltip
//                             formatter={(value, name) => [formatValue(value), name]}
//                             cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
//                         />
//                         <Legend />
//                         <Bar
//                             dataKey="metricAValue"
//                             name={metricALabel}
//                             fill="url(#groupedBarA)"
//                             radius={[8, 8, 0, 0]}
//                         />
//                         <Bar
//                             dataKey="metricBValue"
//                             name={metricBLabel}
//                             fill="url(#groupedBarB)"
//                             radius={[8, 8, 0, 0]}
//                         />
//                     </BarChart>
//                 </ResponsiveContainer>
//             </div>

//             {footer ? (
//                 <div className="mt-3 text-xs ">{footer}</div>
//             ) : null}
//         </div>
//     );
// }

// export default ReportGroupedBarChartCard;
"use client";

import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { useTheme } from "next-themes";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from "recharts";

function ReportGroupedBarChartCard({
    data,
    title = "Grouped bar chart",
    metricA,
    metricB,
    metricALabel = "Current",
    metricBLabel = "Previous",
    getLabel,
    footer,
    height = 320,
    valueFormatter,
}) {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    const items = Array.isArray(data?.items) ? data.items : [];

    const axisTextColor = isDark ? "#E5E7EB" : "#0F172A";
    const axisLineColor = isDark ? "rgba(226,232,240,0.35)" : "rgba(15,23,42,0.35)";
    const gridColor = isDark ? "rgba(148,163,184,0.22)" : "rgba(71,85,105,0.18)";
    const titleColor = isDark ? "#F8FAFC" : "#0F172A";
    const footerColor = isDark ? "#CBD5E1" : "#475569";

    const tooltipBg = isDark ? "#0F172A" : "#FFFFFF";
    const tooltipBorder = isDark ? "#334155" : "#E2E8F0";
    const tooltipText = isDark ? "#F8FAFC" : "#0F172A";

    const legendColor = isDark ? "#E5E7EB" : "#334155";

    const chartData = useMemo(() => {
        return items.map((item, index) => ({
            ...item,
            label: getLabel ? getLabel(item) : item?.name || item?.label || `Item ${index + 1}`,
            metricAValue: Number(item?.[metricA] ?? 0),
            metricBValue: Number(item?.[metricB] ?? 0),
        }));
    }, [items, metricA, metricB, getLabel]);

    const formatValue =
        typeof valueFormatter === "function"
            ? valueFormatter
            : (value) => Number(value ?? 0).toLocaleString("en-US");

    return (
        <Card className="p-4">
            <div className="mb-4">
                <h3
                    className="text-base font-semibold"
                    style={{ color: titleColor }}
                >
                    {title}
                </h3>
            </div>

            <div style={{ width: "100%", height }}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={chartData}
                        margin={{ top: 8, right: 16, left: 0, bottom: 28 }}
                        barGap={8}
                    >
                        <defs>
                            <linearGradient id="groupedBarA" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#22c55e" />
                                <stop offset="100%" stopColor="#14b8a6" />
                            </linearGradient>

                            <linearGradient id="groupedBarB" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#8b5cf6" />
                                <stop offset="100%" stopColor="#6366f1" />
                            </linearGradient>
                        </defs>

                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke={gridColor}
                        />

                        <XAxis
                            dataKey="label"
                            angle={-18}
                            textAnchor="end"
                            interval={0}
                            height={56}
                            tick={{ fontSize: 11, fill: axisTextColor, fontWeight: 700 }}
                            axisLine={{ stroke: axisLineColor }}
                            tickLine={{ stroke: axisLineColor }}
                        />

                        <YAxis
                            tickFormatter={(value) => formatValue(value)}
                            tick={{ fill: axisTextColor, fontSize: 11, fontWeight: 700 }}
                            axisLine={{ stroke: axisLineColor }}
                            tickLine={{ stroke: axisLineColor }}
                        />

                        <Tooltip
                            formatter={(value, name) => [formatValue(value), name]}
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
                            labelStyle={{ color: tooltipText, fontWeight: 700 }}
                            itemStyle={{ color: tooltipText, fontWeight: 700 }}
                        />

                        <Legend
                            wrapperStyle={{
                                color: legendColor,
                                fontSize: 12,
                                fontWeight: 600,
                            }}
                        />

                        <Bar
                            dataKey="metricAValue"
                            name={metricALabel}
                            fill="url(#groupedBarA)"
                            radius={[8, 8, 0, 0]}
                        />

                        <Bar
                            dataKey="metricBValue"
                            name={metricBLabel}
                            fill="url(#groupedBarB)"
                            radius={[8, 8, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {footer ? (
                <div
                    className="mt-3 text-xs"
                    style={{ color: footerColor }}
                >
                    {footer}
                </div>
            ) : null}
        </Card>
    );
}

export default ReportGroupedBarChartCard;