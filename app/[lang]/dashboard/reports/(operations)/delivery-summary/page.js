"use client";
import { useEffect, useMemo, useState } from "react";
import { useSortedColumn } from "../../hooks/useSortedColumn";
import { colLabel } from "../../components/utils/reportColumns";
import FilterRepots from "../../components/reportsFiltersCard";
import ApplyMessage from "../../components/applyMessage";
import TableCard from "@/app/[lang]/components/BaseTable/table"
import PaginationAllItems from "@/app/[lang]/components/Pagination"
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import { areFiltersEqual, normalizeFilters } from "../../components/utils/filterUtils";
import StatusHandler from "@/lib/StatusHandler";
import ReportKpiRow from "../../components/reportStatsCard";
import { Card } from "@/components/ui/card";
import { useServerPagination } from "../../hooks/useServerPagination";
import { TablePageSizeSelect } from "../../components/tablePageSizeSelect";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import { useAppSettings } from "@/provider/appSettingsProvider";
import { getDefaultReportFilters } from "../../components/utils/reportFilters";

function DeliveryPerformanceReport() {
    const {formatNumber,
        formatMoney,
        formatPercent, businessDayStartTime } = useAppSettings();
    const [draftFilters, setDraftFilters] = useState(() =>
  getDefaultReportFilters(undefined, businessDayStartTime)
);

    const [appliedFilters, setAppliedFilters] = useState(null);
    const [refetchKey, setRefetchKey] = useState(0);
    const [pageSize, setPageSize] = useState(10);

    const hasApplied = appliedFilters !== null;
    const endpoint = "/delivery-reports/summary";

    const {data, items, pageCount, currentPage, setCurrentPage, isLoading, isFetching, error, refetch } = useServerPagination({
        endpoint,
        appliedFilters,
        hasApplied,
        refetchKey,
        pageSize,
        itemsKey: "deliveries",
    });
    const {data: chartData } = useReportQuery({
        endpoint,
        filters: appliedFilters ?? {},
        enabled: hasApplied,
        extraParams: {
            page: 1,
            page_size: 10,
        },
        refetchKey,
    });
    const chartDeliveries = chartData?.deliveries ?? [];
    const displayCount = Math.min(chartDeliveries?.length, 5);
    const sortedBy = useSortedColumn(data);

    const allItems = items;
    const totalCount = Number(data?.total_deliveries ?? allItems.length);
    const totalOrdersAll = Number(data?.total_orders_all ?? 0);

    useEffect(() => {
        if (currentPage > pageCount - 1) setCurrentPage(0);
    }, [pageCount, currentPage]);

    const pct = (n) => `${Number(n ?? 0).toFixed(2)}%`;

    const getDeliveryName = (row) => row?.delivery_name || "-";

    const bestPerformerRow = useMemo(() => {
        if (!allItems.length) return null;
        return [...allItems].sort(
            (a, b) => Number(b?.orders_delivered ?? 0) - Number(a?.orders_delivered ?? 0)
        )[0];
    }, [allItems]);

    const worstPerformerRow = useMemo(() => {
        if (!allItems.length) return null;
        return [...allItems].sort(
            (a, b) => Number(a?.orders_delivered ?? 0) - Number(b?.orders_delivered ?? 0)
        )[0];
    }, [allItems]);


    const sortedByOrders = useMemo(() => {
        return [...chartDeliveries].slice(0, 5).sort(
            (a, b) => Number(b?.orders_delivered ?? 0) - Number(a?.orders_delivered ?? 0)
        );
    }, [chartDeliveries]);

    const top5WithOthers = useMemo(() => {
        if (!chartDeliveries.length) return [];

        const sorted = [...chartDeliveries].sort(
            (a, b) => Number(b?.orders_delivered ?? 0) - Number(a?.orders_delivered ?? 0)
        );

        const top5 = sorted.slice(0, 5);
        const others = sorted.slice(5);

        if (!others.length) return top5;



        const othersPct = others.reduce(
            (sum, item) => sum + Number(item?.percentage_of_total ?? 0),
            0
        );

        return [
            ...top5,
            {
                delivery_id: "others",
                delivery_name: "Others",
                percentage_of_total: othersPct,
            },
        ];
    }, [chartDeliveries]);

    const columns = useMemo(() => {
        return [
            // {
            //     key: "delivery_rank",
            //     label: colLabel("Rank", "delivery_rank", sortedBy),
            //     center: true,
            //     render: (row, index) => {
            //         const page = Number(currentPage) || 0;
            //         const size = Number(pageSize) || 10;
            //         const idx = Number(index) || 0;

            //         const globalIndex = (page * size) + idx + 1;
            //         return (
            //             <span className="inline-flex items-center rounded-full border px-2 py-1 text-xs font-semibold">
            //                 #{globalIndex}
            //             </span>
            //         );
            //     },
            //     exportValue: (_, index) => index + 1,
            // },
            {
                key: "delivery_name",
                label: colLabel("Delivery Name", "delivery_name", sortedBy),
                render: (row) => getDeliveryName(row),
                exportValue: (row) => getDeliveryName(row),
            },
            {
                key: "orders_delivered",
                label: colLabel("Orders Delivered", "orders_delivered", sortedBy),
                center: true,
                render: (row) =>
                    Number(row?.orders_delivered ?? 0).toLocaleString("en-US"),
                exportValue: (row) => formatNumber(row?.orders_delivered ?? 0),
            },
            {
                key: "percentage_of_total",
                label: colLabel("% of Total", "percentage_of_total", sortedBy),
                center: true,
                render: (row) => pct(row?.percentage_of_total),
                exportValue: (row) => formatPercent(row?.percentage_of_total ?? 0),
            },
        ];
    }, [currentPage, pageSize, sortedBy]);

    const visibleColumns = useMemo(
        () => ({
            delivery_rank: true,
            delivery_name: true,
            orders_delivered: true,
            percentage_of_total: true,
        }),
        []
    );

    const exportConfig = useMemo(() => {
        return buildExportFromColumns({
            columns,
            visibleColumns,
            rows: allItems,
            ctx: { data },
        });
    }, [columns, visibleColumns, allItems, data]);

    const tiles = useMemo(() => {
        return [
            {
                key: "total-deliveries",
                icon: "🚚",
                label: "Total deliveries",
                value: formatNumber(totalCount),
            },
            {
                key: "total-orders",
                icon: "🧾",
                label: "Total delivered orders",
                value: formatNumber(totalOrdersAll),
            },
            {
                key: "best-performer",
                icon: "🏆",
                label: "Best performer",
                value: bestPerformerRow ? getDeliveryName(bestPerformerRow) : "-",
                sub: bestPerformerRow
                    ? `Orders: ${formatNumber(bestPerformerRow?.orders_delivered ?? 0)}`
                    : undefined,
            },
            {
                key: "worst-performer",
                icon: "📉",
                label: "Worst performer",
                value: worstPerformerRow ? getDeliveryName(worstPerformerRow) : "-",
                sub: worstPerformerRow
                    ? `Orders: ${formatNumber(worstPerformerRow?.orders_delivered ?? 0)}`
                    : undefined,
            },
            // {
            //     key: "avg-orders",
            //     icon: "📊",
            //     label: "Avg. orders / delivery",
            //     value: formatNumber(averageOrdersPerDelivery),
            // },
            // {
            //     key: "top-share",
            //     icon: "🎯",
            //     label: "Top performer share",
            //     value: bestPerformerRow
            //         ? `${Number(bestPerformerRow?.percentage_of_total ?? 0).toFixed(1)}%`
            //         : "0.0%",
            //     sub: bestPerformerRow ? getDeliveryName(bestPerformerRow) : undefined,
            // },
        ];
    }, [
        totalCount,
        totalOrdersAll,
        bestPerformerRow,
        worstPerformerRow,

    ]);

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

    const hasData = hasApplied && !isLoading && !error && (allItems.length > 0 || isFetching);
    const shouldShowIntro = !hasApplied;

    return (
        <>
            <FilterRepots
                exportConfig={{
                    ...exportConfig,
                    fileName: "delivery-performance-report",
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
            
                onRefresh={handleRefresh}/>

            {hasData && (
                <>
                    <ReportKpiRow tiles={tiles} />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
                        <ReportHorizontalBarChartCard
                            data={{ items: sortedByOrders }}
                            title={`Top ${displayCount}: Orders delivered by driver`}
                            metric="orders_delivered"
                            getLabel={getDeliveryName}
                            valueLabel="Orders Delivered"
                            footer={`* Showing the top ${displayCount} drivers by delivered orders`}
                            height={320}
                        />

                        <ReportDonutCard
                            data={{ items: top5WithOthers }}
                            title={`Top ${displayCount}: Delivery distribution`}
                            metric="orders_delivered"
                            getLabel={getDeliveryName}
                            footer={`Top ${displayCount}: By delivery source`}
                            height={320}
                            valueType="count"
                        />
                    </div>
                </>
            )}

            <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>
                {shouldShowIntro ? (
                    <ApplyMessage message="Apply filters to load the delivery summary report." />
                ) : (
                    <StatusHandler
                        refetch={refetch}
                        isLoading={isLoading}
                        error={error}
                        isEmpty={!isLoading && !error && allItems.length === 0}
                        loadingMessage="Loading delivery summary report"
                        errorMessage="Failed to load delivery summary report"
                    >
                        <div className="w-full">
                            <Card>
                                <TableCard
                                    columns={columns}
                                    visibleColumns={visibleColumns}
                                    currentItems={allItems}
                                    isFetching={isFetching}
                                    headerActions={
                                        <TablePageSizeSelect
                                            value={pageSize}
                                            onChange={(val) => { setPageSize(val); setCurrentPage(0); }}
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

export default DeliveryPerformanceReport;