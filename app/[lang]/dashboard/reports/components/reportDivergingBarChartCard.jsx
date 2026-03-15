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
    ReferenceLine,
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
    const items = Array.isArray(data?.items) ? data.items : [];

    const chartData = useMemo(() => {
        return items.map((item, index) => {
            const rawValue = Number(item?.[metric] ?? 0);
            const label = getLabel ? getLabel(item) : item?.name || item?.label || `Item ${index + 1}`;

            return {
                ...item,
                label,
                value: rawValue,
                fill: rawValue >= 0 ? "url(#positiveGradient)" : "url(#negativeGradient)",
            };
        });
    }, [items, metric, getLabel]);

    const formatValue = (value) => `${Number(value ?? 0).toFixed(2)}%`;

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
                                <stop offset="0%" stopColor="#f97316" />
                                <stop offset="100%" stopColor="#ef4444" />
                            </linearGradient>
                        </defs>

                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis
                            type="number"
                            tickFormatter={(value) => `${value}%`}
                        />
                        <YAxis
                            type="category"
                            dataKey="label"
                            width={120}
                            tick={{ fontSize: 12 }}
                        />
                        <ReferenceLine x={0} stroke="#94a3b8" />
                        <Tooltip
                            formatter={(value) => [formatValue(value), valueLabel || title]}
                            cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
                        />
                        <Bar dataKey="value" radius={[8, 8, 8, 8]}>
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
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

export default ReportDivergingBarChartCard;