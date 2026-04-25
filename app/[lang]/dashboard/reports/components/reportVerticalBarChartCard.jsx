"use client";

import { Card } from "@/components/ui/card";
import { useMemo } from "react";
import { useTheme } from "next-themes";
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
    subMetric,
    subMetricLabel,
    subMetricFormatter,
    height = 320,
}) {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    const items = Array.isArray(data?.items) ? data.items : [];

    const axisTextColor = isDark ? "#E5E7EB" : "#0F172A";
    const axisLineColor = isDark ? "rgba(226,232,240,0.35)" : "rgba(15,23,42,0.35)";
    const gridColor = isDark ? "rgba(148,163,184,0.22)" : "rgba(71,85,105,0.18)";
    const titleColor = isDark ? "#F8FAFC" : "#0F172A";
    // const footerColor = isDark ? "#CBD5E1" : "#475569";

    const tooltipBg = isDark ? "#0F172A" : "#FFFFFF";
    const tooltipBorder = isDark ? "#334155" : "#E2E8F0";
    const tooltipText = isDark ? "#F8FAFC" : "#0F172A";

    // const chartData = useMemo(() => {
    //     return items.map((item, index) => ({
    //         ...item,
    //         label: getLabel ? getLabel(item) : item?.name || item?.label || `Item ${index + 1}`,
    //         value: Number(item?.[metric] ?? 0),
    //     }));
    // }, [items, metric, getLabel]);
    const chartData = useMemo(() => {
        return items.map((item, index) => ({
            ...item, // ← ده المفروض يجيب كل حاجة including subMetric
            label: getLabel ? getLabel(item) : `Item ${index + 1}`,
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
                    >
                        <defs>
                            <linearGradient id="verticalBarGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#8b5cf6" />
                                <stop offset="50%" stopColor="#6366f1" />
                                <stop offset="100%" stopColor="#06b6d4" />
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

                        {/* <Tooltip
                            formatter={(value) => [formatValue(value), valueLabel || title]}
                            cursor={{ fill: isDark ? "rgba(99, 102, 241, 0.12)" : "rgba(99, 102, 241, 0.08)" }}
                            contentStyle={{
                                backgroundColor: tooltipBg,
                                border: `1px solid ${tooltipBorder}`,
                                borderRadius: "16px",
                                color: tooltipText,
                            }}
                            labelStyle={{ color: tooltipText, fontWeight: 700 }}
                            itemStyle={{ color: tooltipText, fontWeight: 700 }}
                        /> */}

                        <Tooltip
                            cursor={{ fill: isDark ? "rgba(99, 102, 241, 0.12)" : "rgba(99, 102, 241, 0.08)" }}
                            contentStyle={{
                                backgroundColor: tooltipBg,
                                border: `1px solid ${tooltipBorder}`,
                                borderRadius: "16px",
                                color: tooltipText,
                            }}
                            content={({ active, payload, label }) => {
                                if (!active || !payload?.length) return null;
                                const item = payload[0]?.payload;
                                const sub = subMetric ? item?.[subMetric] : null;
                                const formattedSub = sub
                                    ? (subMetricFormatter ? subMetricFormatter(sub) : sub)
                                    : null;

                                return (
                                    <div style={{
                                        backgroundColor: tooltipBg,
                                        border: `1px solid ${tooltipBorder}`,
                                        borderRadius: "16px",
                                        padding: "10px 14px",
                                        color: tooltipText,
                                    }}>
                                        <div style={{ fontWeight: 700, marginBottom: 6 }}>{item.label}</div>
                                        <div style={{ fontWeight: 700 }}>
                                            {valueLabel || title} : {formatValue(item.value)}
                                        </div>
                                        {formattedSub && (
                                            <div style={{  marginTop: 2  ,fontWeight: 700  }}>
                                                {subMetricLabel ?? subMetric}: {formattedSub}
                                            </div>
                                        )}
                                    </div>
                                );
                            }}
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
                <div
                    className="mt-3 text-xs"
                // style={{ color: footerColor }}
                >
                    {footer}
                </div>
            ) : null}
        </Card>
    );
}

export default ReportVerticalBarChartCard;