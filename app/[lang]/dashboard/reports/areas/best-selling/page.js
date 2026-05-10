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

export default function BestSellingAreasReport() {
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
    const endpoint = "/area-reports/best-selling";

    const {data,
        items: allItems,
        pageCount,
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

    const totalCount = Number(data?.total_areas ?? (allItems || []).length);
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
                key: "rank",
                label: colLabel("Rank", "rank", sortedBy),
                center: true,
                render: (row) => {
                    const r = row.rank ?? "-";
                    return (
                        <span className="inline-flex items-center rounded-full border px-2 py-1 text-xs font-semibold">
                            #{r}
                        </span>
                    );
                },
                exportValue: (row) => row.rank ?? "",
            },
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
                render: (row) => Number(row.total_orders ?? 0).toLocaleString("en-US"),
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
                key: "pct_of_total",
                label: colLabel("% of Total Sales", "pct_of_total", sortedBy),
                center: true,
                render: (row) => {
                    const grand = Number(data?.grand_total_sales ?? 0);
                    const sales = Number(row?.total_sales ?? 0);
                    const value = grand > 0 ? (sales / grand) * 100 : 0;
                    return pct(value);
                },
                exportValue: (row) => {
                    const grand = Number(data?.grand_total_sales ?? 0);
                    const sales = Number(row?.total_sales ?? 0);
                    return grand > 0 ? ((sales / grand) * 100).toFixed(2) : 0;
                },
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
        [data, sortedBy, lang]
    );

    const visibleColumns = useMemo(
        () => ({
            rank: true,
            area_name: true,
            total_orders: true,
            total_sales: true,
            pct_of_total: true,
            avg_order_value: true,
        }),
        []
    );

    const tiles = useMemo(() => {
        const topAreaBySales = [...allItems].sort(
            (a, b) => Number(b?.total_sales ?? 0) - Number(a?.total_sales ?? 0)
        )[0];

        const topAreaByOrders = [...allItems].sort(
            (a, b) => Number(b?.total_orders ?? 0) - Number(a?.total_orders ?? 0)
        )[0];

        const grandTotalSales = Number(data?.grand_total_sales ?? 0);
        const grandTotalOrders = Number(data?.grand_total_orders ?? 0);

        const topAreaShare =
            grandTotalSales > 0
                ? (Number(topAreaBySales?.total_sales ?? 0) / grandTotalSales) * 100
                : 0;

        return [
            {
                key: "ranked-areas",
                icon: "📍",
                label: "Ranked areas",
                value: formatNumber(totalCount ?? 0),
            },
            {
                key: "gross-sales",
                icon: "💰",
                label: "Gross sales",
                value: `${formatNumber(grandTotalSales)} EGP`,
            },
            {
                key: "total-orders",
                icon: "🧾",
                label: "Total orders",
                value: formatNumber(grandTotalOrders),
            },
            // {
            //     key: "avg-sales-per-area",
            //     icon: "📊",
            //     label: "Avg. sales / area",
            //     value: `${formatNumber(avgSalesPerArea)} EGP`,
            // },
            {
                key: "top-area",
                icon: "🏆",
                label: "Top area",
                value: getAreaName(topAreaBySales),
                sub: topAreaBySales
                    ? `${formatNumber(topAreaBySales?.total_sales ?? 0)} EGP`
                    : undefined,
            },
            // {
            //     key: "top-area-share",
            //     icon: "🎯",
            //     label: "Top area share",
            //     value: pct(topAreaShare),
            //     sub: topAreaByOrders
            //         ? `Top orders: ${getAreaName(topAreaByOrders)}`
            //         : undefined,
            // },
        ];
    }, [allItems, data, totalCount]);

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

    const sortedBySales = useMemo(() => {
        return [...chartData?.areas ?? []].sort(
            (a, b) => Number(b?.total_sales ?? 0) - Number(a?.total_sales ?? 0)
        );
    }, [chartData?.areas]);

    const top5PlusOthersForSales = useMemo(() => {
        const sorted = [...chartData?.areas ?? []].sort(
            (a, b) => Number(b?.total_sales ?? 0) - Number(a?.total_sales ?? 0)
        );

        const top5 = sorted.slice(0, 5);
        const others = sorted.slice(5);

        const othersSales = others.reduce(
            (sum, item) => sum + Number(item?.total_sales ?? 0),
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
                    total_orders: others.reduce(
                        (sum, item) => sum + Number(item?.total_orders ?? 0),
                        0
                    ),
                },
            ];
        }

        return top5;
    }, [chartData?.areas]);

    const hasData = hasApplied && !isLoading && !error && allItems.length > 0;
    const shouldShowIntro = !hasApplied;

    return (
        <>
            <FilterRepots
                exportConfig={{
                    ...exportConfig,
                    fileName: "best-selling-areas-report",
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
                        <ReportHorizontalBarChartCard
                            data={{ items: sortedBySales.slice(0, 5) }}
                            title="Top areas by total sales"
                            metric="total_sales"
                            getLabel={getAreaName}
                            valueLabel="Total Sales"
                            footer="* Top 5 ranked by total sales"
                            height={320}
                            valueType="money"
                        />

                        <ReportDonutCard
                            data={{ items: top5PlusOthersForSales }}
                            title="Sales distribution (Top 5 + Others)"
                            metric="total_sales"
                            getLabel={getAreaName}
                            footer="* Metric: Total Sales"
                            height={320}
                            valueType="money"
                        />
                    </div>
                </>
            )}

            <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>
                {shouldShowIntro ? (
                    <ApplyMessage message="Apply filters to load the areas best-selling report." />
                ) : (
                    <StatusHandler
                        refetch={refetch}
                        isLoading={isLoading}
                        error={error}
                        isEmpty={!isLoading && !error && allItems.length === 0}
                        loadingMessage="Loading areas best-selling report"
                        errorMessage="Failed to load areas best-selling report"
                    >
                        <div className="w-full">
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
                        </div>
                    </StatusHandler>
                )}
            </div>
        </>
    );
}