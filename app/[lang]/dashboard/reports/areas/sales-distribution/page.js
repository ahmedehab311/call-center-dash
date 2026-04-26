"use client";
import { useMemo, useState, useEffect } from "react";
import TableCard from "@/app/[lang]/components/BaseTable/table"
import PaginationAllItems from "@/app/[lang]/components/Pagination"
import StatusHandler from "@/lib/StatusHandler"
import FilterRepots from "../../components/reportsFiltersCard";
import { areFiltersEqual, normalizeFilters } from "../../components/utils/filterUtils";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import ReportKpiRow, { formatNumber } from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import ApplyMessage from "../../components/applyMessage";
import { Card } from "@/components/ui/card";
export default function AreaDistributionReport() {
    const DEFAULT_FETCH_LIMIT = 50;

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
    const [refetchKey, setRefetchKey] = useState(0);

    const hasApplied = appliedFilters !== null;
    const pageSize = 10;
    const endpoint = "/area-reports/distribution";

    const appliedLimit = Number(appliedFilters?.limit) || DEFAULT_FETCH_LIMIT;

    const { data, isLoading, error, refetch } = useReportQuery({
        endpoint,
        filters: appliedFilters ?? {},
        enabled: hasApplied,
        limit: appliedLimit,
        refetchKey,
    });

    const allItems = data?.areas ?? [];
    const totalCount = Number(data?.total_areas ?? allItems.length);
    const pageCount = Math.max(1, Math.ceil(allItems.length / pageSize));

    const pagedItems = useMemo(() => {
        const start = currentPage * pageSize;
        return allItems.slice(start, start + pageSize);
    }, [allItems, currentPage, pageSize]);

    useEffect(() => {
        if (currentPage > pageCount - 1) setCurrentPage(0);
    }, [pageCount, currentPage]);

    const money = (n) => {
        const x = Number(n ?? 0);
        return `${x.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })} EGP`;
    };

    const pct = (n) => {
        const x = Number(n ?? 0);
        return `${x.toFixed(2)}%`;
    };

    const getAreaName = (row) => {
        return row?.area_name_en || row?.area_name_ar || `Area #${row?.area_id ?? "-"}`;
    };

    const columns = useMemo(
        () => [
            {
                key: "area_name_ar",
                label: "Area (AR)",
                render: (row) => row.area_name_ar || "-",
                exportValue: (row) => row.area_name_ar || "",
            },
            {
                key: "area_name_en",
                label: "Area (EN)",
                render: (row) => row.area_name_en || "-",
                exportValue: (row) => row.area_name_en || "",
            },
            {
                key: "total_orders",
                label: "Total Orders",
                center: true,
                render: (row) => Number(row.total_orders ?? 0).toLocaleString("en-US"),
                exportValue: (row) => Number(row.total_orders ?? 0),
            },
            {
                key: "total_sales",
                label: "Total Sales",
                center: true,
                render: (row) => money(row.total_sales),
                exportValue: (row) => Number(row.total_sales ?? 0),
            },
            {
                key: "percentage_contribution",
                label: "Contribution %",
                center: true,
                render: (row) => pct(row.percentage_contribution),
                exportValue: (row) => Number(row.percentage_contribution ?? 0),
            },
            {
                key: "avg_order_value",
                label: "Avg. Order Value",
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
        []
    );

    const visibleColumns = useMemo(
        () => ({
            area_name_ar: true,
            area_name_en: true,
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
            {
                key: "avg-sales-per-area",
                icon: "📊",
                label: "Avg. sales / area",
                value: `${formatNumber(avgSalesPerArea)} EGP`,
            },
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

    const handleApply = () => {
        const next = normalizeFilters(draftFilters);
        setAppliedFilters(next);
        setRefetchKey((k) => k + 1);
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

    const donutData = useMemo(() => {
        const sorted = [...allItems].sort(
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
                    total_orders: othersOrders,
                    total_sales: othersSales,
                    percentage_contribution: othersContribution,
                },
            ];
        }

        return top5;
    }, [allItems]);

    const chartBarData = useMemo(() => {
        return [...sortedBySales].slice(0, 10);
    }, [sortedBySales]);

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
            />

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
                                    currentItems={pagedItems}
                                />
                            {hasData && (
                                <PaginationAllItems
                                    currentItems={pagedItems}
                                    currentPage={currentPage}
                                    setCurrentPage={setCurrentPage}
                                    pageCount={pageCount}
                                    isLoading={isLoading}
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