"use client";
import { useMemo } from "react";
import { useTheme } from "next-themes";
import { Card } from "@/components/ui/card";
import {
    ResponsiveContainer,
    ScatterChart,
    Scatter,
    CartesianGrid,
    XAxis,
    YAxis,
    ZAxis,
    Tooltip,
    Cell,
} from "recharts";
import { useAppSettings } from "@/provider/appSettingsProvider";

function ReportGenericScatterBubbleCard({
    data,
    title = "Scatter / Bubble Chart",
    height = 340,
    xMetric = "x",
    yMetric = "y",
    zMetric = "z",
    getLabel,
    xLabel,
    yLabel,
    zLabel,
    xType = "number",
    yType = "number",
    zType = "number",
    footer,
    xFormatter,
    yFormatter,
    zFormatter,
}) {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    const items = Array.isArray(data?.items) ? data.items : [];
    const { formatNumber, formatMoney, formatPercent } = useAppSettings();

    const formatByType = (value, type) => {
        if (type === "money" || type === "currency") return formatMoney(value);
        if (type === "percent") return formatPercent(value);
        return formatNumber(value);
    };

    const fallbackLabel = (item) =>
        item?.customer_name ||
        item?.phone ||
        item?.branch_name_en ||
        item?.branch_name_ar ||
        item?.item_name_en ||
        item?.item_name_ar ||
        `#${item?.user_id ?? item?.branch_id ?? item?.id ?? ""}`;

    const resolveLabel = (item) => {
        if (typeof getLabel === "function") return getLabel(item);
        return fallbackLabel(item);
    };

    const chartData = useMemo(() => {
        return items.map((item, index) => ({
            index,
            label: resolveLabel(item),
            x: Number(item?.[xMetric] ?? 0),
            y: Number(item?.[yMetric] ?? 0),
            z: Number(item?.[zMetric] ?? 0),
            raw: item,
        }));
    }, [items, xMetric, yMetric, zMetric, getLabel]);

    const hasData = chartData.length > 0;

    const maxX = useMemo(() => {
        const max = Math.max(...chartData.map((d) => d.x), 0);
        return max > 0 ? Math.ceil(max * 1.15) : 10;
    }, [chartData]);

    const maxY = useMemo(() => {
        const max = Math.max(...chartData.map((d) => d.y), 0);
        return max > 0 ? Math.ceil(max * 1.15) : 10;
    }, [chartData]);

    const safeXFormatter =
        typeof xFormatter === "function"
            ? xFormatter
            : (value) => formatByType(value, xType);

    const safeYFormatter =
        typeof yFormatter === "function"
            ? yFormatter
            : (value) => formatByType(value, yType);

    const safeZFormatter =
        typeof zFormatter === "function"
            ? zFormatter
            : (value) => formatByType(value, zType);    
    const axisTextColor = isDark ? "#E5E7EB" : "#0F172A";
    const axisLineColor = isDark ? "rgba(226,232,240,0.35)" : "rgba(15,23,42,0.35)";
    const gridColor = isDark ? "rgba(148,163,184,0.22)" : "rgba(71,85,105,0.18)";
    const titleColor = isDark ? "#F8FAFC" : "#0F172A";
    const subTitleColor = isDark ? "#CBD5E1" : "#475569";

    const tooltipBg = isDark ? "#0F172A" : "#FFFFFF";
    const tooltipBorder = isDark ? "#334155" : "#E2E8F0";
    const tooltipText = isDark ? "#F8FAFC" : "#0F172A";
    const tooltipMuted = isDark ? "#CBD5E1" : "#475569";

    const CustomTooltip = ({ active, payload }) => {
        if (!active || !payload?.length) return null;

        const point = payload[0]?.payload;
        if (!point) return null;

        return (
            <div
                className="rounded-2xl px-3 py-3 shadow-lg text-sm min-w-[220px]"
                style={{
                    background: tooltipBg,
                    border: `1px solid ${tooltipBorder}`,
                    color: tooltipText,
                }}
            >
                <div className="font-semibold mb-2" style={{ color: tooltipText }}>
                    {point.label}
                </div>

                <div className="space-y-1">
                    <div style={{ color: tooltipMuted }}>
                        {xLabel || xMetric}:{" "}
                        <span className="font-semibold" style={{ color: tooltipText }}>
                            {safeXFormatter(point.x)}
                        </span>
                    </div>

                    <div style={{ color: tooltipMuted }}>
                        {yLabel || yMetric}:{" "}
                        <span className="font-semibold" style={{ color: tooltipText }}>
                            {safeYFormatter(point.y)}
                        </span>
                    </div>

                    <div style={{ color: tooltipMuted }}>
                        {zLabel || zMetric}:{" "}
                        <span className="font-semibold" style={{ color: tooltipText }}>
                            {safeZFormatter(point.z)}
                        </span>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <Card className=" p-4">
            <div className="mb-3">
                <h3 className="text-sm font-semibold" style={{ color: titleColor }}>
                    {title}
                </h3>

                <p className="text-xs mt-1" style={{ color: subTitleColor }}>
                    X: {xLabel || xMetric} • Y: {yLabel || yMetric}
                    {zLabel ? ` • ${zLabel}` : ""}
                </p>
            </div>

            {!hasData ? (
                <div
                    className="flex items-center justify-center text-sm"
                    style={{ height, color: subTitleColor }}
                >
                    No chart data available.
                </div>
            ) : (
                <>
                    <div style={{ width: "100%", height }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <ScatterChart
                                margin={{ top: 20, right: 20, bottom: 12, left: 8 }}
                            >
                                <CartesianGrid
                                    stroke={gridColor}
                                    strokeDasharray="4 4"
                                />

                                <XAxis
                                    type="number"
                                    dataKey="x"
                                    name={xLabel || xMetric}
                                    domain={[0, maxX]}
                                    tickFormatter={safeXFormatter}
                                    tick={{ fontSize: 12, fill: axisTextColor }}
                                    axisLine={{ stroke: axisLineColor }}
                                    tickLine={{ stroke: axisLineColor }}
                                />

                                <YAxis
                                    type="number"
                                    dataKey="y"
                                    name={yLabel || yMetric}
                                    domain={[0, maxY]}
                                    tickFormatter={safeYFormatter}
                                    tick={{ fontSize: 12, fill: axisTextColor }}
                                    axisLine={{ stroke: axisLineColor }}
                                    tickLine={{ stroke: axisLineColor }}
                                />

                                <ZAxis
                                    type="number"
                                    dataKey="z"
                                    range={[120, 900]}
                                    name={zLabel || zMetric}
                                />

                                <Tooltip content={<CustomTooltip />} />

                                <Scatter data={chartData}>
                                    {chartData.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={index % 2 === 0 ? "#8B5CF6" : "#06B6D4"}
                                            stroke={index % 2 === 0 ? "#6366F1" : "#0891B2"}
                                            strokeWidth={2}
                                            fillOpacity={0.9}
                                        />
                                    ))}
                                </Scatter>
                            </ScatterChart>
                        </ResponsiveContainer>
                    </div>

                    {footer ? (
                        <div className="mt-3 text-xs" style={{ color: subTitleColor }}>
                            {footer}
                        </div>
                    ) : null}
                </>
            )}
        </Card>
    );
}

export default ReportGenericScatterBubbleCard;