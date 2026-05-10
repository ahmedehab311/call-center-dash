"use client";
import { useMemo, useState, useEffect } from "react";
import StatusHandler from "@/lib/StatusHandler"
import FilterRepots from "../../components/reportsFiltersCard";
import { areFiltersEqual, normalizeFilters } from "../../components/utils/filterUtils";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import ReportKpiRow, { formatNumber } from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import ApplyMessage from "../../components/applyMessage";
import { Card } from "@/components/ui/card";
import ReportVerticalBarChartCard from "../../components/reportVerticalBarChartCard";
import { useAppSettings } from "@/provider/appSettingsProvider";
import { getDefaultReportFilters } from "../../components/utils/reportFilters";

export default function AreasOverviewReport() {
    const DEFAULT_FETCH_LIMIT = 50;

    const {formatNumber,
        formatMoney,
        formatPercent, businessDayStartTime } = useAppSettings();

    const [draftFilters, setDraftFilters] = useState(() =>
  getDefaultReportFilters(undefined, businessDayStartTime)
);

    const [appliedFilters, setAppliedFilters] = useState(null);
    const [refetchKey, setRefetchKey] = useState(0);

    const hasApplied = appliedFilters !== null;
    const endpoint = "/area-reports/overview";

    const {data, isLoading, error, refetch } = useReportQuery({
        endpoint,
        filters: appliedFilters ?? {},
        enabled: hasApplied,
        limit: Number(appliedFilters?.limit) || DEFAULT_FETCH_LIMIT,
        refetchKey,
    });

    const bestSellingAreas = data?.best_selling?.areas ?? [];
    const distributionAreas = data?.distribution?.areas ?? [];


    const pct = (n) => formatPercent(n);

    const getAreaName = (row) => {
        return row?.area_name_en || row?.area_name_ar || `Area #${row?.area_id ?? "-"}`;
    };

    const isDirty = useMemo(() => {
        if (appliedFilters === null) return true;
        return !areFiltersEqual(draftFilters, appliedFilters);
    }, [draftFilters, appliedFilters]);

    const handleApply = () => {
        const next = normalizeFilters(draftFilters);
        setAppliedFilters(next);
        setRefetchKey((k) => k + 1);
    };

const handleRefresh = (filtersToRefresh = draftFilters) => {
  const next = normalizeFilters(filtersToRefresh);

  setAppliedFilters(next);
  setRefetchKey((k) => k + 1);
  setCurrentPage(0);
};

useEffect(() => {
        if (appliedFilters === null) {
            handleApply(getDefaultReportFilters());
        }
    }, []);

    const handleReset = () => {
  const defaultFilters = getDefaultReportFilters();

  setDraftFilters(defaultFilters);
  setAppliedFilters(defaultFilters);
  setRefetchKey((k) => k + 1);
  setCurrentPage(0);
};

    const normalizedOverviewAreas = useMemo(() => {
        const distributionMap = new Map(
            distributionAreas.map((item) => [String(item.area_id), item])
        );

        return bestSellingAreas.map((item) => {
            const match = distributionMap.get(String(item.area_id));
            const totalOrders = Number(item?.total_orders ?? match?.total_orders ?? 0);
            const totalSales = Number(item?.total_sales ?? match?.total_sales ?? 0);

            return {
                ...item,
                percentage_contribution: Number(match?.percentage_contribution ?? 0),
                avg_order_value: totalOrders > 0 ? totalSales / totalOrders : 0,
            };
        });
    }, [bestSellingAreas, distributionAreas]);

    const sortedBySales = useMemo(() => {
        return [...normalizedOverviewAreas].sort(
            (a, b) => Number(b?.total_sales ?? 0) - Number(a?.total_sales ?? 0)
        );
    }, [normalizedOverviewAreas]);

    const sortedByOrders = useMemo(() => {
        return [...normalizedOverviewAreas].sort(
            (a, b) => Number(b?.total_orders ?? 0) - Number(a?.total_orders ?? 0)
        );
    }, [normalizedOverviewAreas]);

    const sortedByAvgOrderValue = useMemo(() => {
        return [...normalizedOverviewAreas].sort(
            (a, b) => Number(b?.avg_order_value ?? 0) - Number(a?.avg_order_value ?? 0)
        );
    }, [normalizedOverviewAreas]);

    const donutData = useMemo(() => {
        const sorted = [...normalizedOverviewAreas].sort(
            (a, b) =>
                Number(b?.percentage_contribution ?? 0) -
                Number(a?.percentage_contribution ?? 0)
        );

        const top5 = sorted.slice(0, 5);
        const others = sorted.slice(5);

        const othersContribution = others.reduce(
            (sum, item) => sum + Number(item?.percentage_contribution ?? 0),
            0
        );

        const othersSales = others.reduce(
            (sum, item) => sum + Number(item?.total_sales ?? 0),
            0
        );

        const othersOrders = others.reduce(
            (sum, item) => sum + Number(item?.total_orders ?? 0),
            0
        );

        if (others.length > 0) {
            return [
                ...top5,
                {
                    area_id: "others",
                    area_name_en: "Others",
                    area_name_ar: "Others",
                    total_sales: othersSales,
                    total_orders: othersOrders,
                    percentage_contribution: othersContribution,
                    avg_order_value:
                        othersOrders > 0 ? othersSales / othersOrders : 0,
                },
            ];
        }

        return top5;
    }, [normalizedOverviewAreas]);

    const totalAreas = Number(
        data?.best_selling?.total_areas ??
        data?.distribution?.total_areas ??
        normalizedOverviewAreas.length
    );

    const totalSales = Number(
        data?.best_selling?.grand_total_sales ??
        data?.distribution?.total_all_sales ??
        0
    );

    const totalOrders = Number(
        data?.best_selling?.grand_total_orders ??
        data?.distribution?.total_all_orders ??
        0
    );

    const topSalesArea = sortedBySales[0];
    const topOrdersArea = sortedByOrders[0];
    const topAvgOrderArea = sortedByAvgOrderValue[0];

    const topContributorItem =
        normalizedOverviewAreas.find(
            (item) => getAreaName(item) === String(data?.distribution?.top_contributor ?? "").trim()
        ) || donutData[0];

    const avgSalesPerArea = totalAreas > 0 ? totalSales / totalAreas : 0;
    const topAreaShare = Number(topContributorItem?.percentage_contribution ?? 0);

    const tiles = useMemo(() => {
        return [
            {
                key: "total-areas",
                icon: "🗺️",
                label: "Total areas",
                value: formatNumber(totalAreas),
            },
            {
                key: "total-sales",
                icon: "💰",
                label: "Total sales",
                value: `${formatMoney(totalSales)}`,
            },
            {
                key: "total-orders",
                icon: "🧾",
                label: "Total orders",
                value: formatNumber(totalOrders),
            },
            {
                key: "top-contributor",
                icon: "🏆",
                label: "Top contributor",
                value: getAreaName(topContributorItem),
                sub: formatPercent(topAreaShare),
            },
            {
                key: "top-orders-area",
                icon: "🚚",
                label: "Top orders area",
                value: getAreaName(topOrdersArea),
                sub: topOrdersArea
                    ? `Orders: ${formatNumber(topOrdersArea?.total_orders ?? 0)}`
                    : undefined,
            },
            // {
            //     key: "avg-sales-per-area",
            //     icon: "📊",
            //     label: "Avg. sales / area",
            //     value: `${formatNumber(avgSalesPerArea)} EGP`,
            //     sub: topAvgOrderArea
            //         ? `Best avg check: ${getAreaName(topAvgOrderArea)}`
            //         : undefined,
            // },
        ];
    }, [
        totalAreas,
        totalSales,
        totalOrders,
        topContributorItem,
        topAreaShare,
        topOrdersArea,
        avgSalesPerArea,
        topAvgOrderArea,
    ]);

    const hasAnyAreaData =
        normalizedOverviewAreas.length > 0 ||
        bestSellingAreas.length > 0 ||
        distributionAreas.length > 0;

    const hasData = hasApplied && !isLoading && !error && hasAnyAreaData;
    const shouldShowIntro = !hasApplied;

    return (
        <>
            <FilterRepots
                filters={draftFilters}
                setFilters={setDraftFilters}
                onApply={handleApply}
                onReset={handleReset}
                applyDisabled={!isDirty}
                applyLabel={appliedFilters === null ? "Load" : "Apply"}
                enabledFilters={["date", "restaurant", "area", "branch"]}
                onRefresh={handleRefresh}/>

            {hasData && (
                <>
                    <ReportKpiRow tiles={tiles} />

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 mb-3">
                        <ReportHorizontalBarChartCard
                            data={{ items: sortedBySales.slice(0, 10) }}
                            title="Top areas by total sales"
                            metric="total_sales"
                            getLabel={getAreaName}
                            valueLabel="Total Sales"
                            footer="* Ranked by total sales"
                            height={320}
                            valueType="money"
                        />

                        <ReportDonutCard
                            data={{ items: donutData }}
                            title="Sales contribution distribution"
                            metric="percentage_contribution"
                            getLabel={getAreaName}
                            footer="* Metric: Contribution percentage"
                            height={320}
                        />
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 mb-3">
                        <ReportHorizontalBarChartCard
                            data={{ items: sortedByOrders.slice(0, 10) }}
                            title="Top areas by total orders"
                            metric="total_orders"
                            getLabel={getAreaName}
                            valueLabel="Total Orders"
                            footer="* Ranked by total orders"
                            height={320}
                        />

                        <ReportVerticalBarChartCard
                            data={{ items: sortedByAvgOrderValue.slice(0, 10) }}
                            title="Average order value by area"
                            metric="avg_order_value"
                            getLabel={getAreaName}
                            valueLabel="Avg. Order Value"
                            footer="* Calculated as total sales ÷ total orders"
                            height={320}
                        />
                    </div>
                </>
            )}

            <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>
                {shouldShowIntro ? (
                    <ApplyMessage message="Apply filters to load the areas overview report." />
                ) : (
                    <StatusHandler
                        refetch={refetch}
                        isLoading={isLoading}
                        error={error}
                        isEmpty={!isLoading && !error && !hasAnyAreaData}
                        loadingMessage="Loading areas overview report"
                        errorMessage="Failed to load areas overview report"
                    >
                        <div className="w-full">
                            <Card>
                                <div />
                            </Card>
                        </div>
                    </StatusHandler>
                )}
            </div>
        </>
    );
}