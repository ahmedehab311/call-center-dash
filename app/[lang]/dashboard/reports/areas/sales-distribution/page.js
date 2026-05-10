"use client";
import { useMemo, useState, useEffect } from "react";
import TableCard from "@/app/[lang]/components/BaseTable/table"
import PaginationAllItems from "@/app/[lang]/components/Pagination"
import StatusHandler from "@/lib/StatusHandler"
import FilterRepots from "../../components/reportsFiltersCard";
import { areFiltersEqual, normalizeFilters } from "../../components/utils/filterUtils";
import { useServerPagination } from "../../hooks/useServerPagination";
import { TablePageSizeSelect } from "../../components/tablePageSizeSelect";
import ReportKpiRow, { formatNumber } from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import ApplyMessage from "../../components/applyMessage";
import { Card } from "@/components/ui/card";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import { useSortedColumn } from "../../hooks/useSortedColumn";
import { colLabel } from "../../components/utils/reportColumns";
import { useAppSettings } from "@/provider/appSettingsProvider";
import { useParams } from "next/navigation";
import { getLocalizedField } from "../../components/utils/localizedField";
import { getDefaultReportFilters } from "../../components/utils/reportFilters";
export default function AreaDistributionReport() {
    const DEFAULT_FETCH_LIMIT = 10;
 const {lang } = useParams();
    const {formatNumber,
        formatMoney,
        formatPercent, businessDayStartTime } = useAppSettings();

    const [draftFilters, setDraftFilters] = useState(() =>
  getDefaultReportFilters(undefined, businessDayStartTime)
);
    const [pageSize, setPageSize] = useState(10);

    const [appliedFilters, setAppliedFilters] = useState(null);
    const [refetchKey, setRefetchKey] = useState(0);

    const hasApplied = appliedFilters !== null;
    const endpoint = "/area-reports/distribution";

    const {data,
        items: allItems,
        pageCount,
        // totalCount,
        currentPage,
        setCurrentPage,
        isLoading,
        isFetching,
        error,
        refetch,
    } = useServerPagination({
        endpoint,
        appliedFilters: appliedFilters ?? {},
        hasApplied,
        refetchKey,
        pageSize,
        itemsKey: "areas",
    });
    const {data: chartData, isFetching: isChartFetching } = useReportQuery({
        endpoint: endpoint,
        filters: appliedFilters ?? {},
        enabled: hasApplied,
        extraParams: {
            page: 1,
            page_size: 5,
        },
        refetchKey,
    });
    const totalCount = Number(data?.total_areas ?? (allItems || []).length);

    const displayedItems = useMemo(() => {
        return (allItems || []).map((r, idx) => ({
            ...r,
            rank: (currentPage * pageSize) + idx + 1,
        }));
    }, [allItems, currentPage, pageSize]);

    const money = (n) => formatMoney(n);

    const pct = (n) => {
        const x = Number(n ?? 0);
        return formatPercent(x);
    };

    const getAreaName = (row) => {
        return getLocalizedField(row, "area_name", lang, `Area #${row?.area_id ?? "-"}`);
    };

    const sortedBy = useSortedColumn(data);
    const columns = useMemo(
        () => [
            {
                key: "area_name",
                label: colLabel(lang === "ar" ? "المنطقة" : "Area", "area_name", sortedBy),
                render: (row) => getLocalizedField(row, "area_name", lang, "-"),
                exportValue: (row) => getLocalizedField(row, "area_name", lang, "-"),
            },
            {
                key: "total_orders",
                label: colLabel("Total Orders", "total_orders", sortedBy),
                center: true,
                render: (row) => formatNumber(row.total_orders ?? 0),
                exportValue: (row) => Number(row.total_orders ?? 0),
            },
            {
                key: "total_sales",
                label: colLabel("Total Sales", "total_sales", sortedBy),
                center: true,
                render: (row) => money(row.total_sales),
                exportValue: (row) => Number(row.total_sales ?? 0),
            },
            {
                key: "percentage_contribution",
                label: colLabel("Contribution %", "percentage_contribution", sortedBy),
                center: true,
                render: (row) => pct(row.percentage_contribution),
                exportValue: (row) => Number(row.percentage_contribution ?? 0),
            },
            {
                key: "avg_order_value",
                label: colLabel("Avg. Order Value", "avg_order_value", sortedBy),
                center: true,
                render: (row) => {
                    const orders = Number(row?.total_orders ?? 0);
                    const sales = Number(row?.total_sales ?? 0);
                    const avg = orders > 0 ? sales / orders : 0;
                    return money(avg);
                },
                exportValue: (row) => {
                    const orders = Number(row?.total_orders ?? 0);
                    const sales = Number(row?.total_sales ?? 0);
                    return orders > 0 ? sales / orders : 0;
                },
            },
        ],
        [sortedBy, lang]
    );

    const visibleColumns = useMemo(
        () => ({
            area_name: true,
            total_orders: true,
            total_sales: true,
            percentage_contribution: true,
            avg_order_value: true,
        }),
        []
    );

    const sortedByContribution = useMemo(() => {
        return [...allItems].sort(
            (a, b) =>
                Number(b?.percentage_contribution ?? 0) -
                Number(a?.percentage_contribution ?? 0)
        );
    }, [allItems]);

    const sortedBySales = useMemo(() => {
        return [...allItems].sort(
            (a, b) => Number(b?.total_sales ?? 0) - Number(a?.total_sales ?? 0)
        );
    }, [allItems]);

    const highestOrdersArea = useMemo(() => {
        if (!allItems.length) return null;

        return [...allItems].sort(
            (a, b) => Number(b?.total_orders ?? 0) - Number(a?.total_orders ?? 0)
        )[0];
    }, [allItems]);

    const highestAverageValueArea = useMemo(() => {
        if (!allItems.length) return null;

        return [...allItems].sort((a, b) => {
            const aOrders = Number(a?.total_orders ?? 0);
            const bOrders = Number(b?.total_orders ?? 0);
            const aSales = Number(a?.total_sales ?? 0);
            const bSales = Number(b?.total_sales ?? 0);

            const aAvg = aOrders > 0 ? aSales / aOrders : 0;
            const bAvg = bOrders > 0 ? bSales / bOrders : 0;

            return bAvg - aAvg;
        })[0];
    }, [allItems]);

    const tiles = useMemo(() => {
        const totalAllSales = Number(data?.total_all_sales ?? 0);
        const totalAllOrders = Number(data?.total_all_orders ?? 0);
        const avgSalesPerArea = totalCount > 0 ? totalAllSales / totalCount : 0;
        const topArea = sortedByContribution[0];

        return [
            {
                key: "distributed-areas",
                icon: "🗺️",
                label: "Distributed areas",
                value: formatNumber(totalCount ?? 0),
            },
            {
                key: "total-sales",
                icon: "💰",
                label: "Total sales",
                value: `${formatNumber(totalAllSales)} EGP`,
            },
            {
                key: "total-orders",
                icon: "🧾",
                label: "Total orders",
                value: formatNumber(totalAllOrders),
            },
            // {
            //     key: "avg-sales-per-area",
            //     icon: "📊",
            //     label: "Avg. sales / area",
            //     value: `${formatNumber(avgSalesPerArea)} EGP`,
            // },
            {
                key: "top-contributor",
                icon: "🏆",
                label: "Top contributor",
                value: data?.top_contributor || getAreaName(topArea),
                sub: topArea ? pct(topArea?.percentage_contribution ?? 0) : undefined,
            },
            {
                key: "highest-orders-area",
                icon: "🚚",
                label: "Highest orders area",
                value: getAreaName(highestOrdersArea),
                sub: highestOrdersArea
                    ? `Orders: ${formatNumber(highestOrdersArea?.total_orders ?? 0)}`
                    : undefined,
            },
        ];
    }, [data, totalCount, sortedByContribution, highestOrdersArea]);

    const exportConfig = useMemo(() => {
        return buildExportFromColumns({
            columns,
            visibleColumns,
            rows: allItems,
            ctx: { data },
        });
    }, [columns, visibleColumns, allItems, data]);

    const isDirty = useMemo(() => {
        if (appliedFilters === null) return true;
        if (hasApplied && allItems.length === 0 && !error) return true;
        return !areFiltersEqual(draftFilters, appliedFilters);
    }, [draftFilters, appliedFilters, error, hasApplied, allItems.length]);

    const handleApply = (filtersToApply = draftFilters) => {
        const next = normalizeFilters(filtersToApply);
        setAppliedFilters(next);
        setRefetchKey((k) => k + 1);
        setCurrentPage(0);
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
    const donutData = useMemo(() => {
        const sorted = [...(chartData?.areas ?? [])].sort(
            (a, b) =>
                Number(b?.percentage_contribution ?? 0) -
                Number(a?.percentage_contribution ?? 0)
        );

        const top5 = sorted.slice(0, 5);
        const others = sorted.slice(5);

        const othersContribution = others.reduce(
            (sum, item) => sum + Number(item?.percentage_contribution ?? 0), 0
        );
        const othersSales = others.reduce(
            (sum, item) => sum + Number(item?.total_sales ?? 0), 0
        );
        const othersOrders = others.reduce(
            (sum, item) => sum + Number(item?.total_orders ?? 0), 0
        );

        if (others.length > 0) {
            return [
                ...top5,
                {
                    area_id: "others",
                    area_name_en: "Others",
                    area_name_ar: "Others",
                    total_orders: othersOrders,
                    total_sales: othersSales,
                    percentage_contribution: othersContribution,
                },
            ];
        }

        return top5;
    }, [chartData?.areas]); 

    const chartBarData = useMemo(() => {
        return [...(chartData?.areas ?? [])].slice(0, 5);
    }, [chartData?.areas]);

    const hasData = hasApplied && !isLoading && !error && allItems.length > 0;
    const shouldShowIntro = !hasApplied;

    return (
        <>
            <FilterRepots
                exportConfig={{
                    ...exportConfig,
                    fileName: "area-distribution-report",
                }}
                filters={draftFilters}
                setFilters={setDraftFilters}
                currentItems={allItems}
                onApply={handleApply}
                onReset={handleReset}
                applyDisabled={!isDirty}
                resetDisabled={!hasApplied}
                applyLabel={appliedFilters === null ? "Load" : "Apply"}
                enabledFilters={["date", "restaurant", "area", "branch"]}
                maxLimit={DEFAULT_FETCH_LIMIT}
            
                onRefresh={handleRefresh}/>

            {hasData && (
                <>
                    <ReportKpiRow tiles={tiles} />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
                        <ReportDonutCard
                            data={{ items: donutData }}
                            title="Area contribution distribution"
                            metric="percentage_contribution"
                            getLabel={getAreaName}
                            footer="* Metric: Contribution percentage"
                            height={320}
                        />

                        <ReportHorizontalBarChartCard
                            data={{ items: chartBarData }}
                            title="Top areas by total sales"
                            metric="total_sales"
                            getLabel={getAreaName}
                            valueLabel="Total Sales"
                            footer="* Sorted by total sales"
                            height={320}
                            valueType="money"
                        />
                    </div>
                </>
            )}

            <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>
                {shouldShowIntro ? (
                    <ApplyMessage message="Apply filters to load the areas sales distribution report." />
                ) : (
                    <div className="w-full">
                        <StatusHandler
                            refetch={refetch}
                            isLoading={isLoading}
                            error={error}
                            isEmpty={!isLoading && !error && allItems.length === 0}
                            loadingMessage="Loading areas sales distribution report"
                            errorMessage="Failed to load areas sales distribution report"
                        >
                            <Card>
                                <TableCard
                                    columns={columns}
                                    visibleColumns={visibleColumns}
                                    currentItems={displayedItems}
                                    isFetching={isFetching}
                                    headerActions={
                                        <TablePageSizeSelect
                                            value={pageSize}
                                            onChange={(val) => {
                                                setPageSize(val);
                                                setCurrentPage(0);
                                            }}
                                        />
                                    }
                                />
                                {hasData && (
                                    <PaginationAllItems
                                        currentItems={allItems}
                                        currentPage={currentPage}
                                        setCurrentPage={setCurrentPage}
                                        pageCount={pageCount}
                                        isLoading={isFetching}
                                    />
                                )}
                            </Card>
                        </StatusHandler>

                    </div>
                )}
            </div>
        </>
    );
}