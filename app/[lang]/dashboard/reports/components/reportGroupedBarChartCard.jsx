"use client";

import { useMemo } from "react";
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
    const items = Array.isArray(data?.items) ? data.items : [];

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
        <div className="rounded-2xl border p-4 shadow-sm">
            <div className="mb-4">
                <h3 className="text-base font-semibold">{title}</h3>
            </div>

            <div style={{ width: "100%", height }}>
                <ResponsiveContainer>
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

                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis
                            dataKey="label"
                            angle={-18}
                            textAnchor="end"
                            interval={0}
                            height={56}
                            tick={{ fontSize: 11 }}
                        />
                        <YAxis tickFormatter={(value) => formatValue(value)} />
                        <Tooltip
                            formatter={(value, name) => [formatValue(value), name]}
                            cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
                        />
                        <Legend />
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
                <div className="mt-3 text-xs opacity-80">{footer}</div>
            ) : null}
        </div>
    );
}

export default ReportGroupedBarChartCard;