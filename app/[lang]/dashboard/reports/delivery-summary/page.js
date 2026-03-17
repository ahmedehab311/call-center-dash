    "use client";
    import { useEffect, useMemo, useState } from "react";
    import FilterRepots from "../components/reportsFiltersCard";
    import ApplyMessage from "../components/applyMessage";
    import TableCard from "@/app/[lang]/components/BaseTable/table"
    import PaginationAllItems from "@/app/[lang]/components/Pagination"
    import ReportHorizontalBarChartCard from "../components/reportBarChartCard";
    import ReportDonutCard from "../components/donutChart";
    import { buildExportFromColumns } from "../components/tableExportUtils";
    import { areFiltersEqual, normalizeFilters } from "../components/filterUtils";
    import { formatNumber } from "../components/reportStatsCard";
    import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
    import StatusHandler from "@/lib/StatusHandler";
    import ReportKpiRow from "../components/reportStatsCard";
    function DeliveryPerformanceReport() {
        const DEFAULT_FETCH_LIMIT = 100;

        const [draftFilters, setDraftFilters] = useState({
            dateFrom: "",
            dateTo: "",
            restaurantId: "",
            areaId: "",
            branchId: "",
            limit: String(DEFAULT_FETCH_LIMIT),
        });

        const [appliedFilters, setAppliedFilters] = useState(null);
        const [currentPage, setCurrentPage] = useState(0);

        const hasApplied = appliedFilters !== null;
        const pageSize = 10;
        const endpoint = "/delivery-reports/summary";

        const appliedLimit = Number(appliedFilters?.limit) || DEFAULT_FETCH_LIMIT;

        const { data, isLoading, error, refetch } = useReportQuery({
            endpoint,
            filters: appliedFilters ?? {},
            enabled: hasApplied,
            limit: appliedLimit,
        });

        const allItems = data?.deliveries ?? [];
        const totalCount = Number(data?.total_deliveries ?? allItems.length);
        const totalOrdersAll = Number(data?.total_orders_all ?? 0);

        const pageCount = Math.max(1, Math.ceil(totalCount / pageSize));

        const pagedItems = useMemo(() => {
            const start = currentPage * pageSize;
            return allItems.slice(start, start + pageSize);
        }, [allItems, currentPage, pageSize]);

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

        const averageOrdersPerDelivery = useMemo(() => {
            if (!totalCount) return 0;
            return totalOrdersAll / totalCount;
        }, [totalOrdersAll, totalCount]);

        const sortedByOrders = useMemo(() => {
            return [...allItems].sort(
                (a, b) => Number(b?.orders_delivered ?? 0) - Number(a?.orders_delivered ?? 0)
            );
        }, [allItems]);

        const top5WithOthers = useMemo(() => {
            if (!allItems.length) return [];

            const sorted = [...allItems].sort(
                (a, b) => Number(b?.orders_delivered ?? 0) - Number(a?.orders_delivered ?? 0)
            );

            const top5 = sorted.slice(0, 5);
            const others = sorted.slice(5);

            if (!others.length) return top5;

            const othersOrders = others.reduce(
                (sum, item) => sum + Number(item?.orders_delivered ?? 0),
                0
            );

            const othersPct = others.reduce(
                (sum, item) => sum + Number(item?.percentage_of_total ?? 0),
                0
            );

            return [
                ...top5,
                {
                    delivery_id: "others",
                    delivery_name: "Others",
                    orders_delivered: othersOrders,
                    percentage_of_total: othersPct,
                },
            ];
        }, [allItems]);

        const columns = useMemo(() => {
            return [
                {
                    key: "delivery_rank",
                    label: "Rank",
                    center: true,
                    render: (row, index) => {
                        const globalIndex = currentPage * pageSize + index + 1;
                        return (
                            <span className="inline-flex items-center rounded-full border px-2 py-1 text-xs font-semibold">
                                #{globalIndex}
                            </span>
                        );
                    },
                    exportValue: (_, index) => index + 1,
                },
                {
                    key: "delivery_name",
                    label: "Delivery Name",
                    render: (row) => getDeliveryName(row),
                    exportValue: (row) => getDeliveryName(row),
                },
                {
                    key: "orders_delivered",
                    label: "Orders Delivered",
                    center: true,
                    render: (row) =>
                        Number(row?.orders_delivered ?? 0).toLocaleString("en-US"),
                    exportValue: (row) => Number(row?.orders_delivered ?? 0),
                },
                {
                    key: "percentage_of_total",
                    label: "% of Total",
                    center: true,
                    render: (row) => pct(row?.percentage_of_total),
                    exportValue: (row) => Number(row?.percentage_of_total ?? 0),
                },
            ];
        }, [currentPage, pageSize]);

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
                {
                    key: "avg-orders",
                    icon: "📊",
                    label: "Avg. orders / delivery",
                    value: formatNumber(averageOrdersPerDelivery),
                },
                {
                    key: "top-share",
                    icon: "🎯",
                    label: "Top performer share",
                    value: bestPerformerRow
                        ? `${Number(bestPerformerRow?.percentage_of_total ?? 0).toFixed(1)}%`
                        : "0.0%",
                    sub: bestPerformerRow ? getDeliveryName(bestPerformerRow) : undefined,
                },
            ];
        }, [
            totalCount,
            totalOrdersAll,
            bestPerformerRow,
            worstPerformerRow,
            averageOrdersPerDelivery,
        ]);

        const isDirty = useMemo(() => {
            if (appliedFilters === null) return true;
            return !areFiltersEqual(draftFilters, appliedFilters);
        }, [draftFilters, appliedFilters]);

        const handleApply = () => {
            const next = normalizeFilters(draftFilters);
            setAppliedFilters(next);
            setCurrentPage(0);
        };

        const handleReset = () => {
            const empty = {
                dateFrom: "",
                dateTo: "",
                restaurantId: "",
                areaId: "",
                branchId: "",
                limit: String(DEFAULT_FETCH_LIMIT),
            };
            setDraftFilters(empty);
            setAppliedFilters(null);
            setCurrentPage(0);
        };

        const hasData = hasApplied && !isLoading && !error && allItems.length > 0;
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
                    applyLabel={appliedFilters === null ? "Load" : "Apply"}
                    enabledFilters={["date", "restaurant", "area", "branch"]}
                />

                {hasData && (
                    <>
                        <ReportKpiRow tiles={tiles} />

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
                            <ReportHorizontalBarChartCard
                                data={{ items: sortedByOrders }}
                                title="Orders delivered by driver"
                                metric="orders_delivered"
                                getLabel={getDeliveryName}
                                valueLabel="Orders Delivered"
                                footer="* Sorted by delivered orders"
                                height={320}
                            />

                            <ReportDonutCard
                                data={{ items: top5WithOthers }}
                                title="Delivery distribution"
                                metric="orders_delivered"
                                getLabel={getDeliveryName}
                                footer="* Top 5 + Others"
                                height={320}
                            />
                        </div>
                    </>
                )}

                <div className="min-h-[260px] flex items-center justify-center">
                    {shouldShowIntro ? (
                        <ApplyMessage />
                    ) : (
                        <div className="w-full">
                            <StatusHandler
                                refetch={refetch}
                                isLoading={isLoading}
                                error={error}
                                isEmpty={!isLoading && !error && allItems.length === 0}
                                loadingMessage="Loading report"
                                errorMessage="Failed to load delivery performance report"
                            >
                                <TableCard
                                    columns={columns}
                                    visibleColumns={visibleColumns}
                                    currentItems={pagedItems}
                                />
                            </StatusHandler>
                        </div>
                    )}
                </div>

                {hasData && (
                    <PaginationAllItems
                        currentItems={pagedItems}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        pageCount={pageCount}
                        isLoading={isLoading}
                    />
                )}
            </>
        );
    }

    export default DeliveryPerformanceReport;