// import { Card } from "@/components/ui/card";
// import { useMemo } from "react";
// import {
//     ResponsiveContainer,
//     ScatterChart,
//     Scatter,
//     CartesianGrid,
//     XAxis,
//     YAxis,
//     ZAxis,
//     Tooltip,
//     ReferenceLine,
//     Cell,
// } from "recharts";

// function ReportScatterBubbleChartCard({
//     data,
//     title = "Scatter / Bubble Chart",
//     height = 320,
//     xMetric = "x",
//     yMetric = "y",
//     zMetric = "z",
//     getLabel,
//     xLabel,
//     yLabel,
//     zLabel,
//     footer,
// }) {
//     const items = data?.items ?? [];

//     const fallbackLabel = (item) =>
//         item?.name ||
//         item?.title ||
//         item?.branch_name_en ||
//         item?.branch_name_ar ||
//         item?.item_name_en ||
//         item?.item_name_ar ||
//         `#${item?.id ?? ""}`;

//     const resolveLabel = (item) => {
//         if (typeof getLabel === "function") return getLabel(item);
//         return fallbackLabel(item);
//     };

//     const formatNumber = (value) => {
//         const n = Number(value ?? 0);
//         return n.toLocaleString("en-US", {
//             maximumFractionDigits: 2,
//         });
//     };

//     const formatPct = (value) => `${Number(value ?? 0).toFixed(1)}%`;

//     const chartData = useMemo(() => {
//         return items.map((item, index) => {
//             const x = Number(item?.[xMetric] ?? 0);
//             const y = Number(item?.[yMetric] ?? 0);
//             const z = Number(item?.[zMetric] ?? 0);
//             const delta = y - x;

//             let fill = "#3b82f6"; // blue = balanced
//             let stroke = "#1d4ed8";

//             if (delta > 2) {
//                 fill = "#10b981"; // green = sales share better
//                 stroke = "#047857";
//             } else if (delta < -2) {
//                 fill = "#f59e0b"; // orange = orders share bigger than sales share
//                 stroke = "#d97706";
//             }

//             return {
//                 index,
//                 label: resolveLabel(item),
//                 x,
//                 y,
//                 z,
//                 delta,
//                 fill,
//                 stroke,
//                 raw: item,
//             };
//         });
//     }, [items, xMetric, yMetric, zMetric]);

//     const maxAxis = useMemo(() => {
//         const values = chartData.flatMap((p) => [p.x, p.y]);
//         const max = Math.max(...values, 0);
//         if (max <= 10) return 10;
//         if (max <= 25) return 25;
//         if (max <= 50) return 50;
//         if (max <= 75) return 75;
//         return 100;
//     }, [chartData]);

//     const hasData = chartData.length > 0;

//     const CustomTooltip = ({ active, payload }) => {
//         if (!active || !payload?.length) return null;

//         const point = payload[0]?.payload;
//         if (!point) return null;

//         const positive = point.delta > 0;
//         const neutral = Math.abs(point.delta) < 0.01;

//         return (
//             <div className="rounded-2xl border border-slate-200 bg-white/95 backdrop-blur px-3 py-3 shadow-lg text-sm min-w-[220px]">
//                 <div className="font-semibold  mb-2">{point.label}</div>

//                 <div className="space-y-1 text">
//                     <div>
//                         {xLabel || xMetric}:{" "}
//                         <span className="font-semibold ">
//                             {formatPct(point.x)}
//                         </span>
//                     </div>
//                     <div>
//                         {yLabel || yMetric}:{" "}
//                         <span className="font-semibold ">
//                             {formatPct(point.y)}
//                         </span>
//                     </div>
//                     <div>
//                         {zLabel || zMetric}:{" "}
//                         <span className="font-semibold ">
//                             {formatNumber(point.z)}
//                         </span>
//                     </div>
//                     <div>
//                         Share Delta:{" "}
//                         <span
//                             className={`font-semibold ${
//                                 neutral
//                                     ? "text-sky-600"
//                                     : positive
//                                     ? "text-emerald-600"
//                                     : "text-orange-500"
//                             }`}
//                         >
//                             {point.delta > 0 ? "+" : ""}
//                             {point.delta.toFixed(1)}%
//                         </span>
//                     </div>
//                 </div>
//             </div>
//         );
//     };
// const isDark =
//     typeof document !== "undefined" &&
//     document.documentElement.classList.contains("dark");

// const axisTextColor = isDark ? "#ffffff" : "#000000";
// const axisLineColor = isDark ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.35)";
//     return (
//         <Card className="rounded-2xl border  p-4 shadow-sm">
//             <div className="mb-3">
//                 <h3 className="text-sm font-semibold ">{title}</h3>
//                 <p className="text-xs mt-1">
//                     X: {xLabel || xMetric} • Y: {yLabel || yMetric}
//                     {zLabel ? ` • ${zLabel}` : ""}
//                 </p>
//             </div>

//             {!hasData ? (
//                 <div
//                     className="flex items-center justify-center text-sm"
//                     style={{ height }}
//                 >
//                     No chart data available.
//                 </div>
//             ) : (
//                 <>
//                     <div style={{ width: "100%", height }}>
//                         <ResponsiveContainer>
//                             <ScatterChart margin={{ top: 20, right: 20, bottom: 12, left: 8 }}>
//                             <CartesianGrid strokeDasharray="4 4" className="opacity-30" />

// <XAxis
//     type="number"
//     dataKey="x"
//     name={xLabel || xMetric}
//     domain={[0, maxAxis]}
//     tickFormatter={(value) => `${value}%`}
//     tick={{ fontSize: 12, fill: axisTextColor }}
//     axisLine={{ stroke: axisLineColor }}
//     tickLine={{ stroke: axisLineColor }}
// />

// <YAxis
//     type="number"
//     dataKey="y"
//     name={yLabel || yMetric}
//     domain={[0, maxAxis]}
//     tickFormatter={(value) => `${value}%`}
//     tick={{ fontSize: 12, fill: axisTextColor }}
//     axisLine={{ stroke: axisLineColor }}
//     tickLine={{ stroke: axisLineColor }}
// />
//                                 <ZAxis
//                                     type="number"
//                                     dataKey="z"
//                                     range={[120, 900]}
//                                     name={zLabel || zMetric}
//                                 />

//                                 <ReferenceLine
//                                     segment={[
//                                         { x: 0, y: 0 },
//                                         { x: maxAxis, y: maxAxis },
//                                     ]}
//                                     stroke="#6366f1"
//                                     strokeDasharray="6 6"
//                                     strokeWidth={2}
//                                 />

//                                 <Tooltip content={<CustomTooltip />} />

//                                 <Scatter data={chartData}>
//                                     {chartData.map((entry, index) => (
//                                         <Cell
//                                             key={`cell-${index}`}
//                                             fill={entry.fill}
//                                             stroke={entry.stroke}
//                                             strokeWidth={2}
//                                             fillOpacity={0.85}
//                                         />
//                                     ))}
//                                 </Scatter>
//                             </ScatterChart>
//                         </ResponsiveContainer>
//                     </div>

//                     <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
//                         <div className="inline-flex items-center gap-2">
//                             <span className="h-3 w-3 rounded-full bg-emerald-500 inline-block" />
//                             Sales share stronger than orders share
//                         </div>
//                         <div className="inline-flex items-center gap-2">
//                             <span className="h-3 w-3 rounded-full bg-sky-500 inline-block" />
//                             Balanced performance
//                         </div>
//                         <div className="inline-flex items-center gap-2">
//                             <span className="h-3 w-3 rounded-full bg-amber-500 inline-block" />
//                             Orders share stronger than sales share
//                         </div>
//                     </div>
//                 </>
//             )}

//             {footer ? <div className="mt-3 text-xs">{footer}</div> : null}
//         </Card>
//     );
// }

// export default ReportScatterBubbleChartCard;
import { Card } from "@/components/ui/card";
import { useMemo } from "react";
import { useTheme } from "next-themes";
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  CartesianGrid,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  ReferenceLine,
  Cell,
} from "recharts";

function ReportScatterBubbleChartCard({
  data,
  title = "Scatter / Bubble Chart",
  height = 320,
  xMetric = "x",
  yMetric = "y",
  zMetric = "z",
  getLabel,
  xLabel,
  yLabel,
  zLabel,
  footer,
  xType = "percent",   // percent | number | currency
  yType = "number",    // هنا average_check => number أو currency
  zType = "number",
  currency = "EGP",
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const items = data?.items ?? [];

  const fallbackLabel = (item) =>
    item?.name ||
    item?.title ||
    item?.branch_name_en ||
    item?.branch_name_ar ||
    item?.item_name_en ||
    item?.item_name_ar ||
    `#${item?.id ?? ""}`;

  const resolveLabel = (item) => {
    if (typeof getLabel === "function") return getLabel(item);
    return fallbackLabel(item);
  };

  const formatNumber = (value, digits = 2) => {
    const n = Number(value ?? 0);
    return n.toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: digits,
    });
  };

  const formatCurrency = (value) => {
    const n = Number(value ?? 0);
    return n.toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  };

  const formatPercent = (value) => {
    const n = Number(value ?? 0);
    return `${n.toFixed(2)}%`;
  };

  const formatByType = (value, type) => {
    if (type === "percent") return formatPercent(value);
    if (type === "currency") return formatCurrency(value);
    return formatNumber(value, 2);
  };

  const chartData = useMemo(() => {
    return items.map((item, index) => {
      const x = Number(item?.[xMetric] ?? 0);
      const y = Number(item?.[yMetric] ?? 0);
      const z = Number(item?.[zMetric] ?? 0);

      const delta = xType === "percent" && yType === "percent" ? y - x : 0;

      let fill = "#3b82f6";
      let stroke = "#1d4ed8";

      if (xType === "percent" && yType === "percent") {
        if (delta > 2) {
          fill = "#10b981";
          stroke = "#047857";
        } else if (delta < -2) {
          fill = "#f59e0b";
          stroke = "#d97706";
        }
      }

      return {
        index,
        label: resolveLabel(item),
        x,
        y,
        z,
        delta,
        fill,
        stroke,
        raw: item,
      };
    });
  }, [items, xMetric, yMetric, zMetric, xType, yType]);

  const xDomain = useMemo(() => {
    const values = chartData.map((p) => p.x);
    const max = Math.max(...values, 0);

    if (xType === "percent") return [0, 100];

    const paddedMax = max * 1.1;
    return [0, paddedMax || 10];
  }, [chartData, xType]);

  const yDomain = useMemo(() => {
    const values = chartData.map((p) => p.y);
    const max = Math.max(...values, 0);

    if (yType === "percent") return [0, 100];

    const paddedMax = max * 1.1;
    return [0, paddedMax || 10];
  }, [chartData, yType]);

  const hasData = chartData.length > 0;

  const axisTextColor = isDark ? "#e5e7eb" : "#0f172a";
  const axisLineColor = isDark ? "rgba(255,255,255,0.28)" : "rgba(15,23,42,0.22)";
  const gridColor = isDark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.10)";
  const tooltipBg = isDark ? "rgba(15,23,42,0.96)" : "rgba(255,255,255,0.96)";
  const tooltipBorder = isDark ? "rgba(148,163,184,0.25)" : "rgba(148,163,184,0.22)";
  const tooltipTitle = isDark ? "#f8fafc" : "#0f172a";
  const tooltipText = isDark ? "#cbd5e1" : "#334155";

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;

    const point = payload[0]?.payload;
    if (!point) return null;

    const showDelta = xType === "percent" && yType === "percent";
    const positive = point.delta > 0;
    const neutral = Math.abs(point.delta) < 0.01;

    return (
      <div
        className="rounded-2xl backdrop-blur px-3 py-3 shadow-lg text-sm min-w-[220px]"
        style={{
          background: tooltipBg,
          border: `1px solid ${tooltipBorder}`,
        }}
      >
        <div
          className="font-semibold mb-2"
          style={{ color: tooltipTitle }}
        >
          {point.label}
        </div>

        <div className="space-y-1" style={{ color: tooltipText }}>
          <div>
            {xLabel || xMetric}:{" "}
            <span className="font-semibold" style={{ color: tooltipTitle }}>
              {formatByType(point.x, xType)}
            </span>
          </div>

          <div>
            {yLabel || yMetric}:{" "}
            <span className="font-semibold" style={{ color: tooltipTitle }}>
              {formatByType(point.y, yType)}
            </span>
          </div>

          <div>
            {zLabel || zMetric}:{" "}
            <span className="font-semibold" style={{ color: tooltipTitle }}>
              {zType === "currency"
                ? `${formatByType(point.z, zType)} ${currency}`
                : formatByType(point.z, zType)}
            </span>
          </div>

          {showDelta ? (
            <div>
              Share Delta:{" "}
              <span
                className={`font-semibold ${
                  neutral
                    ? "text-sky-600"
                    : positive
                    ? "text-emerald-600"
                    : "text-orange-500"
                }`}
              >
                {point.delta > 0 ? "+" : ""}
                {point.delta.toFixed(2)}%
              </span>
            </div>
          ) : null}
        </div>
      </div>
    );
  };

  return (
    <Card className="rounded-2xl border p-4 shadow-sm">
      <div className="mb-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="text-xs mt-1">
          X: {xLabel || xMetric} • Y: {yLabel || yMetric}
          {zLabel ? ` • ${zLabel}` : ""}
        </p>
      </div>

      {!hasData ? (
        <div className="flex items-center justify-center text-sm" style={{ height }}>
          No chart data available.
        </div>
      ) : (
        <>
          <div style={{ width: "100%", height }}>
            <ResponsiveContainer>
              <ScatterChart margin={{ top: 20, right: 20, bottom: 12, left: 8 }}>
                <CartesianGrid strokeDasharray="4 4" stroke={gridColor} />

                <XAxis
                  type="number"
                  dataKey="x"
                  name={xLabel || xMetric}
                  domain={xDomain}
                  tickFormatter={(value) => formatByType(value, xType)}
                  tick={{ fontSize: 12, fill: axisTextColor }}
                  axisLine={{ stroke: axisLineColor }}
                  tickLine={{ stroke: axisLineColor }}
                />

                <YAxis
                  type="number"
                  dataKey="y"
                  name={yLabel || yMetric}
                  domain={yDomain}
                  tickFormatter={(value) => formatByType(value, yType)}
                  tick={{ fontSize: 12, fill: axisTextColor }}
                  axisLine={{ stroke: axisLineColor }}
                  tickLine={{ stroke: axisLineColor }}
                  width={70}
                />

                <ZAxis
                  type="number"
                  dataKey="z"
                  range={[120, 900]}
                  name={zLabel || zMetric}
                />

                {xType === "percent" && yType === "percent" ? (
                  <ReferenceLine
                    segment={[
                      { x: 0, y: 0 },
                      { x: 100, y: 100 },
                    ]}
                    stroke="#6366f1"
                    strokeDasharray="6 6"
                    strokeWidth={2}
                  />
                ) : null}

                <Tooltip content={<CustomTooltip />} />

                <Scatter data={chartData}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.fill}
                      stroke={entry.stroke}
                      strokeWidth={2}
                      fillOpacity={0.85}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
            <div className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-emerald-500 inline-block" />
              Sales share stronger than orders share
            </div>
            <div className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-sky-500 inline-block" />
              Balanced performance
            </div>
            <div className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-amber-500 inline-block" />
              Orders share stronger than sales share
            </div>
          </div>
        </>
      )}

      {footer ? <div className="mt-3 text-xs">{footer}</div> : null}
    </Card>
  );
}

export default ReportScatterBubbleChartCard;