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
    Cell,
} from "recharts";

function ReportVerticalBarChartCard({
    data,
    title = "Vertical bar chart",
    metric,
    getLabel,
    valueLabel,
    footer,
    height = 320,
}) {
    const items = Array.isArray(data?.items) ? data.items : [];

    const chartData = useMemo(() => {
        return items.map((item, index) => ({
            ...item,
            label: getLabel ? getLabel(item) : item?.name || item?.label || `Item ${index + 1}`,
            value: Number(item?.[metric] ?? 0),
        }));
    }, [items, metric, getLabel]);

    const isPercentMetric =
        String(metric || "").toLowerCase().includes("percentage") ||
        String(metric || "").toLowerCase().includes("growth");

    const formatValue = (value) =>
        isPercentMetric
            ? `${Number(value ?? 0).toFixed(2)}%`
            : Number(value ?? 0).toLocaleString("en-US");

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
                    >
                        <defs>
                            <linearGradient id="verticalBarGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#8b5cf6" />
                                <stop offset="50%" stopColor="#6366f1" />
                                <stop offset="100%" stopColor="#06b6d4" />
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
                            formatter={(value) => [formatValue(value), valueLabel || title]}
                            cursor={{ fill: "rgba(99, 102, 241, 0.08)" }}
                        />
                        <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                            {chartData.map((_, index) => (
                                <Cell key={`cell-${index}`} fill="url(#verticalBarGradient)" />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {footer ? (
                <div className="mt-3 text-xs opacity-80">{footer}</div>
            ) : null}
        </div>
    );
}

export default ReportVerticalBarChartCard;