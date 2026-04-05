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
//     Cell,
//     ReferenceLine,
// } from "recharts";

// function ReportDivergingBarChartCard({
//     data,
//     title = "Diverging bar chart",
//     metric,
//     getLabel,
//     valueLabel,
//     footer,
//     height = 320,
// }) {
//     const items = Array.isArray(data?.items) ? data.items : [];

//     const chartData = useMemo(() => {
//         return items.map((item, index) => {
//             const rawValue = Number(item?.[metric] ?? 0);
//             const label = getLabel ? getLabel(item) : item?.name || item?.label || `Item ${index + 1}`;

//             return {
//                 ...item,
//                 label,
//                 value: rawValue,
//                 fill: rawValue >= 0 ? "url(#positiveGradient)" : "url(#negativeGradient)",
//             };
//         });
//     }, [items, metric, getLabel]);

//     const formatValue = (value) => `${Number(value ?? 0).toFixed(2)}%`;

//     return (
//         <div className="rounded-2xl border p-4 shadow-sm">
//             <div className="mb-4">
//                 <h3 className="text-base font-semibold">{title}</h3>
//             </div>

//             <div style={{ width: "100%", height }}>
//                 <ResponsiveContainer>
//                     <BarChart
//                         data={chartData}
//                         layout="vertical"
//                         margin={{ top: 8, right: 20, left: 8, bottom: 8 }}
//                     >
//                         <defs>
//                             <linearGradient id="positiveGradient" x1="0" y1="0" x2="1" y2="0">
//                                 <stop offset="0%" stopColor="#22c55e" />
//                                 <stop offset="100%" stopColor="#06b6d4" />
//                             </linearGradient>

//                             <linearGradient id="negativeGradient" x1="0" y1="0" x2="1" y2="0">
//                                 <stop offset="0%" stopColor="#f97316" />
//                                 <stop offset="100%" stopColor="#ef4444" />
//                             </linearGradient>
//                         </defs>

//                         <CartesianGrid strokeDasharray="3 3" vertical={false} />
//                         <XAxis
//                             type="number"
//                             tickFormatter={(value) => `${value}%`}
//                         />
//                         <YAxis
//                             type="category"
//                             dataKey="label"
//                             width={120}
//                             tick={{ fontSize: 12 }}
//                         />
//                         <ReferenceLine x={0} stroke="#94a3b8" />
//                         <Tooltip
//                             formatter={(value) => [formatValue(value), valueLabel || title]}
//                             cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
//                         />
//                         <Bar dataKey="value" radius={[8, 8, 8, 8]}>
//                             {chartData.map((entry, index) => (
//                                 <Cell key={`cell-${index}`} fill={entry.fill} />
//                             ))}
//                         </Bar>
//                     </BarChart>
//                 </ResponsiveContainer>
//             </div>

//             {footer ? (
//                 <div className="mt-3 text-xs ">{footer}</div>
//             ) : null}
//         </div>
//     );
// }

// export default ReportDivergingBarChartCard;
import { useMemo } from "react";
import { useTheme } from "next-themes";
import {
    ResponsiveContainer,
    BarChart,
    CartesianGrid,
    XAxis,
    YAxis,
    ReferenceLine,
    Tooltip,
    Bar,
    Cell,
} from "recharts";

function ReportDivergingBarChartCard({
    data,
    title = "Diverging bar chart",
    metric,
    getLabel,
    valueLabel,
    footer,
    height = 320,
}) {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    const items = Array.isArray(data?.items) ? data.items : [];

    const chartData = useMemo(() => {
        return items.map((item, index) => {
            const rawValue = Number(item?.[metric] ?? 0);
            const label = getLabel
                ? getLabel(item)
                : item?.name || item?.label || `Item ${index + 1}`;

            return {
                ...item,
                label,
                value: rawValue,
                fill:
                    rawValue >= 0
                        ? "url(#positiveGradient)"
                        : "url(#negativeGradient)",
            };
        });
    }, [items, metric, getLabel]);

    const formatValue = (value) => `${Number(value ?? 0).toFixed(2)}%`;

    const maxAbsValue = useMemo(() => {
        const max = Math.max(...chartData.map((item) => Math.abs(item.value)), 0);
        if (max <= 10) return 10;
        return Math.ceil(max * 1.1);
    }, [chartData]);

    const axisTextColor = isDark ? "#e5e7eb" : "#0f172a";
    const axisLineColor = isDark
        ? "rgba(255,255,255,0.25)"
        : "rgba(15,23,42,0.25)";
    const gridColor = isDark
        ? "rgba(255,255,255,0.10)"
        : "rgba(15,23,42,0.10)";
    const referenceLineColor = isDark ? "#94a3b8" : "#64748b";
    const tooltipBg = isDark ? "rgba(15,23,42,0.96)" : "rgba(255,255,255,0.96)";
    const tooltipBorder = isDark
        ? "rgba(148,163,184,0.28)"
        : "rgba(148,163,184,0.22)";
    const tooltipTitleColor = isDark ? "#f8fafc" : "#0f172a";
    const tooltipTextColor = isDark ? "#cbd5e1" : "#334155";
    const cursorFill = isDark
        ? "rgba(148, 163, 184, 0.12)"
        : "rgba(148, 163, 184, 0.08)";

    const CustomTooltip = ({ active, payload }) => {
        if (!active || !payload?.length) return null;

        const point = payload[0]?.payload;
        if (!point) return null;

        return (
            <div
                className="rounded-2xl px-3 py-3 shadow-lg text-sm min-w-[200px]"
                style={{
                    background: tooltipBg,
                    border: `1px solid ${tooltipBorder}`,
                    color: tooltipTextColor,
                }}
            >
                <div
                    className="font-semibold mb-2"
                    style={{ color: tooltipTitleColor }}
                >
                    {point.label}
                </div>

                <div>
                    {valueLabel || title}:{" "}
                    <span
                        className={`font-semibold ${point.value >= 0 ? "text-emerald-500" : "text-red-500"
                            }`}
                    >
                        {formatValue(point.value)}
                    </span>
                </div>
            </div>
        );
    };

    return (
        <div className="rounded-2xl border p-4 shadow-sm">
            <div className="mb-4">
                <h3 className="text-base font-semibold">{title}</h3>
            </div>

            <div style={{ width: "100%", height }}>
                <ResponsiveContainer>
                    <BarChart
                        data={chartData}
                        layout="vertical"
                        margin={{ top: 8, right: 20, left: 8, bottom: 8 }}
                    >
                        <defs>
                            <linearGradient id="positiveGradient" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor="#22c55e" />
                                <stop offset="100%" stopColor="#06b6d4" />
                            </linearGradient>

                            <linearGradient id="negativeGradient" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor="#ef4444" />   // red-500
                                <stop offset="100%" stopColor="#b91c1c" />
                            </linearGradient>
                        </defs>

                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke={gridColor}
                        />

                        <XAxis
                            type="number"
                            domain={[-maxAbsValue, maxAbsValue]}
                            tickFormatter={formatValue}
                            tick={{ fontSize: 12, fill: axisTextColor }}
                            axisLine={{ stroke: axisLineColor }}
                            tickLine={{ stroke: axisLineColor }}
                        />

                        <YAxis
                            type="category"
                            dataKey="label"
                            width={120}
                            tick={{ fontSize: 12, fill: axisTextColor }}
                            axisLine={{ stroke: axisLineColor }}
                            tickLine={{ stroke: axisLineColor }}
                        />

                        <ReferenceLine x={0} stroke={referenceLineColor} />

                        <Tooltip
                            content={<CustomTooltip />}
                            cursor={{ fill: cursorFill }}
                        />

                        <Bar dataKey="value" radius={[8, 8, 8, 8]}>
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {footer ? <div className="mt-3 text-xs">{footer}</div> : null}
        </div>
    );
}

export default ReportDivergingBarChartCard;