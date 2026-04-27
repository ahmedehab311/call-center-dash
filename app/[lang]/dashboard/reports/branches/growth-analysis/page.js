"use client";
import { useEffect, useMemo, useState } from "react";
import { useSortedColumn } from "../../hooks/useSortedColumn";
import { colLabel } from "../../components/utils/reportColumns";
import FilterRepots from "../../components/reportsFiltersCard";
import ReportKpiRow from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportScatterBubbleChartCard from "../../components/reportScatterBubbleChartCard";
import TableCard from "@/app/[lang]/components/BaseTable/table";
import PaginationAllItems from "@/app/[lang]/components/Pagination";
import StatusHandler from "@/lib/StatusHandler";
import { useServerPagination } from "../../hooks/useServerPagination";
import { TablePageSizeSelect } from "../../components/tablePageSizeSelect";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import { normalizeFilters } from "../../components/utils/filterUtils";
import { areFiltersEqual } from "../../components/utils/filterUtils";
import { formatNumber } from "../../components/reportStatsCard";
import ApplyMessage from "../../components/applyMessage";
import ReportDonutCard from "../../components/donutChart";
import ReportDivergingBarChartCard from "../../components/reportDivergingBarChartCard";
import ReportVerticalBarChartCard from "../../components/reportVerticalBarChartCard";
import ReportGroupedBarChartCard from "../../components/reportGroupedBarChartCard";
import { Card } from "@/components/ui/card";
function BranchGrowthReport() {
    const [draftFilters, setDraftFilters] = useState({
        dateFrom: "",
        dateTo: "",
        restaurantId: "",
        areaId: "",
        branchId: "",
    });

    const [appliedFilters, setAppliedFilters] = useState(null);
    // const [currentPage, setCurrentPage] = useState(0);
    const [refetchKey, setRefetchKey] = useState(0);

    const hasApplied = appliedFilters !== null;
    const [pageSize, setPageSize] = useState(10);
    const endpoint = "/branch-reports/growth";

    const {
        data,
        items: allItems,
        pageCount,
        currentPage,
        setCurrentPage,
        isLoading,
        isFetching,
        error,
        refetch,
        totalCount,
    } = useServerPagination({
        endpoint,
        appliedFilters,
        hasApplied,
        refetchKey,
        pageSize,
        itemsKey: "branches",
    });

    const sortedBy = useSortedColumn(data);



    const getBranchName = (branch) => {
        return (
            String(branch?.branch_name_en ?? "").trim() ||
            String(branch?.branch_name_ar ?? "").trim() ||
            `Branch #${branch?.branch_id ?? "-"}`
        );
    };

    const getBranchAddress = (branch) => {
        return (
            String(branch?.address_en ?? "").trim() ||
            String(branch?.address_ar ?? "").trim() ||
            "-"
        );
    };

    const getBranchStatus = (branch) => {
        const raw = String(branch?.status ?? "").trim();
        if (raw === "1") return "Active";
        if (raw === "0") return "Inactive";
        return "Unknown";
    };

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

    const getTrendLabel = (row) => {
        const trend = String(row?.trend ?? "").toLowerCase();
        if (trend === "up") return "Up";
        if (trend === "down") return "Down";
        return "Flat";
    };

    const rankedBranches = useMemo(() => {
        return [...allItems]
            .sort(
                (a, b) =>
                    Number(b?.sales_growth_percentage ?? 0) -
                    Number(a?.sales_growth_percentage ?? 0)
            )
            .map((item, index) => ({
                ...item,
                growth_rank: (currentPage * pageSize) + index + 1,
            }));
    }, [allItems, currentPage, pageSize]);

    const pagedItems = useMemo(() => rankedBranches, [rankedBranches]);

    useEffect(() => {
        if (currentPage > pageCount - 1) setCurrentPage(0);
    }, [pageCount, currentPage]);

    const bestGrowthBranch = useMemo(() => {
        if (!rankedBranches.length) return null;
        return rankedBranches[0];
    }, [rankedBranches]);

    const worstGrowthBranch = useMemo(() => {
        if (!rankedBranches.length) return null;
        return [...rankedBranches].sort(
            (a, b) =>
                Number(a?.sales_growth_percentage ?? 0) -
                Number(b?.sales_growth_percentage ?? 0)
        )[0];
    }, [rankedBranches]);

    const highestOrdersGrowthBranch = useMemo(() => {
        if (!allItems.length) return null;
        return [...allItems].sort(
            (a, b) =>
                Number(b?.orders_growth_percentage ?? 0) -
                Number(a?.orders_growth_percentage ?? 0)
        )[0];
    }, [allItems]);

    const positiveTrendCount = useMemo(() => {
        return allItems.filter(
            (item) => String(item?.trend ?? "").toLowerCase() === "up"
        ).length;
    }, [allItems]);

    const negativeTrendCount = useMemo(() => {
        return allItems.filter(
            (item) => String(item?.trend ?? "").toLowerCase() === "down"
        ).length;
    }, [allItems]);

    const columns = useMemo(() => {
        return [
            {
                key: "growth_rank",
                label: colLabel("Rank", "growth_rank", sortedBy),
                center: true,
                render: (row) => (
                    <span className="inline-flex items-center rounded-full border px-2 py-1 text-xs font-semibold">
                        #{row.growth_rank ?? "-"}
                    </span>
                ),
                exportValue: (row) => row.growth_rank ?? "",
            },
            {
                key: "branch_name_en",
                label: colLabel("Branch", "branch_name_en", sortedBy),
                render: (row) => getBranchName(row),
                exportValue: (row) => getBranchName(row),
            },
            {
                key: "address_en",
                label: colLabel("Address", "address_en", sortedBy),
                render: (row) => getBranchAddress(row),
                exportValue: (row) => getBranchAddress(row),
            },
            {
                key: "current_period_sales",
                label: colLabel("Current Sales", "current_period_sales", sortedBy),
                center: true,
                render: (row) => money(row.current_period_sales),
                exportValue: (row) => Number(row.current_period_sales ?? 0),
            },
            {
                key: "previous_period_sales",
                label: colLabel("Previous Sales", "previous_period_sales", sortedBy),
                center: true,
                render: (row) => money(row.previous_period_sales),
                exportValue: (row) => Number(row.previous_period_sales ?? 0),
            },
            {
                key: "sales_growth_percentage",
                label: colLabel("Sales Growth", "sales_growth_percentage", sortedBy),
                center: true,
                render: (row) => pct(row.sales_growth_percentage),
                exportValue: (row) => Number(row.sales_growth_percentage ?? 0),
            },
            {
                key: "current_period_orders",
                label: colLabel("Current Orders", "current_period_orders", sortedBy),
                center: true,
                render: (row) =>
                    Number(row.current_period_orders ?? 0).toLocaleString("en-US"),
                exportValue: (row) => Number(row.current_period_orders ?? 0),
            },
            {
                key: "previous_period_orders",
                label: colLabel("Previous Orders", "previous_period_orders", sortedBy),
                center: true,
                render: (row) =>
                    Number(row.previous_period_orders ?? 0).toLocaleString("en-US"),
                exportValue: (row) => Number(row.previous_period_orders ?? 0),
            },
            {
                key: "orders_growth_percentage",
                label: colLabel("Orders Growth", "orders_growth_percentage", sortedBy),
                center: true,
                render: (row) => pct(row.orders_growth_percentage),
                exportValue: (row) => Number(row.orders_growth_percentage ?? 0),
            },
            {
                key: "trend",
                label: colLabel("Trend", "trend", sortedBy),
                center: true,
                render: (row) => getTrendLabel(row),
                exportValue: (row) => getTrendLabel(row),
            },
            {
                key: "status",
                label: colLabel("Status", "status", sortedBy),
                center: true,
                render: (row) => getBranchStatus(row),
                exportValue: (row) => getBranchStatus(row),
            },
        ];
    }, [sortedBy]);

    const visibleColumns = useMemo(
        () => ({
            growth_rank: true,
            branch_name_en: true,
            address_en: true,
            current_period_sales: true,
            previous_period_sales: true,
            sales_growth_percentage: true,
            current_period_orders: true,
            previous_period_orders: true,
            orders_growth_percentage: true,
            trend: true,
            status: true,
        }),
        []
    );

    // const tiles = useMemo(() => {
    //     return [
    //         {
    //             key: "compared-branches",
    //             icon: "🏬",
    //             label: "Compared branches",
    //             value: formatNumber(totalCount),
    //         },
    //         {
    //             key: "avg-sales-growth",
    //             icon: "📈",
    //             label: "Avg. sales growth",
    //             value: pct(data?.average_sales_growth ?? 0),
    //         },
    //         {
    //             key: "avg-orders-growth",
    //             icon: "📦",
    //             label: "Avg. orders growth",
    //             value: pct(data?.average_orders_growth ?? 0),
    //         },
    //         {
    //             key: "best-performer",
    //             icon: "🏆",
    //             label: "Best performer",
    //             value: bestGrowthBranch ? getBranchName(bestGrowthBranch) : "-",
    //             sub: bestGrowthBranch
    //                 ? `Sales growth: ${pct(bestGrowthBranch?.sales_growth_percentage ?? 0)}`
    //                 : undefined,
    //         },
    //         {
    //             key: "worst-performer",
    //             icon: "📉",
    //             label: "Worst performer",
    //             value: worstGrowthBranch ? getBranchName(worstGrowthBranch) : "-",
    //             sub: worstGrowthBranch
    //                 ? `Sales growth: ${pct(worstGrowthBranch?.sales_growth_percentage ?? 0)}`
    //                 : undefined,
    //         },
    //         {
    //             key: "highest-orders-growth",
    //             icon: "🚀",
    //             label: "Highest orders growth",
    //             value: highestOrdersGrowthBranch
    //                 ? getBranchName(highestOrdersGrowthBranch)
    //                 : "-",
    //             sub: highestOrdersGrowthBranch
    //                 ? `Orders growth: ${pct(
    //                     highestOrdersGrowthBranch?.orders_growth_percentage ?? 0
    //                 )}`
    //                 : undefined,
    //         },
    //         {
    //             key: "positive-trends",
    //             icon: "🟢",
    //             label: "Positive trends",
    //             value: formatNumber(positiveTrendCount),
    //         },
    //         {
    //             key: "negative-trends",
    //             icon: "🔻",
    //             label: "Negative trends",
    //             value: formatNumber(negativeTrendCount),
    //         },
    //     ];
    // }, [
    //     totalCount,
    //     data,
    //     bestGrowthBranch,
    //     worstGrowthBranch,
    //     highestOrdersGrowthBranch,
    //     positiveTrendCount,
    //     negativeTrendCount,
    // ]);
    const tiles = useMemo(() => {
        return [
            {
                key: "compared-branches",
                icon: "🏬",
                label: "Compared branches",
                value: formatNumber(data?.total_branches ?? 0),
            },
            {
                key: "avg-sales-growth",
                icon: "📈",
                label: "Avg. sales growth",
                value: pct(data?.average_sales_growth ?? 0),
            },
            {
                key: "avg-orders-growth",
                icon: "📦",
                label: "Avg. orders growth",
                value: pct(data?.average_orders_growth ?? 0),
            },
            {
                key: "best-performer",
                icon: "🏆",
                label: "Best performer",
                value: data?.best_performer ?? "-",
            },
            {
                key: "worst-performer",
                icon: "📉",
                label: "Worst performer",
                value: data?.worst_performer ?? "-",
            },
        ];
    }, [data]);
    const salesGrowthChartItems = useMemo(() => {
        return [...rankedBranches].slice(0, 10);
    }, [rankedBranches]);

    const ordersGrowthChartItems = useMemo(() => {
        return [...allItems]
            .sort(
                (a, b) =>
                    Number(b?.orders_growth_percentage ?? 0) -
                    Number(a?.orders_growth_percentage ?? 0)
            )
            .slice(0, 10);
    }, [allItems]);

    const currentSalesChartItems = useMemo(() => {
        return [...allItems]
            .sort(
                (a, b) =>
                    Number(b?.current_period_sales ?? 0) -
                    Number(a?.current_period_sales ?? 0)
            )
            .slice(0, 10);
    }, [allItems]);

    const exportConfig = useMemo(() => {
        return buildExportFromColumns({
            columns,
            visibleColumns,
            rows: rankedBranches,
            ctx: { data },
        });
    }, [columns, visibleColumns, rankedBranches, data]);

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

    const handleReset = () => {
        const empty = {
            dateFrom: "",
            dateTo: "",
            restaurantId: "",
            areaId: "",
            branchId: "",
        };
        setDraftFilters(empty);
        setAppliedFilters(null);
        setCurrentPage(0);
    };

    const hasData = hasApplied && !isLoading && !error && (allItems.length > 0 || isFetching);
    const shouldShowIntro = !hasApplied;

    return (
        <>
            <FilterRepots
                exportConfig={{
                    ...exportConfig,
                    fileName: "branch-growth-report",
                }}
                filters={draftFilters}
                setFilters={setDraftFilters}
                currentItems={rankedBranches}
                onApply={handleApply}
                onReset={handleReset}
                applyDisabled={!isDirty}
                resetDisabled={!hasApplied}
                applyLabel={appliedFilters === null ? "Load" : "Apply"}
                enabledFilters={["date", "restaurant", "area", "branch"]}
            />

            {hasData && (
                <>
                    <ReportKpiRow tiles={tiles} />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-2">
                        <ReportDivergingBarChartCard
                            data={{ items: salesGrowthChartItems }}
                            title="Sales growth by branch"
                            metric="sales_growth_percentage"
                            getLabel={getBranchName}
                            valueLabel="Sales Growth %"
                            footer="* Positive values grow to the right, negative values to the left"
                            height={320}
                        />

                        <ReportVerticalBarChartCard
                            data={{ items: ordersGrowthChartItems }}
                            title="Orders growth by branch"
                            metric="orders_growth_percentage"
                            getLabel={getBranchName}
                            valueLabel="Orders Growth %"
                            footer="* Sorted by orders growth percentage"
                            height={320}
                        />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-2">
                        <ReportGroupedBarChartCard
                            data={{ items: allItems }}
                            title="Current vs previous sales"
                            metricA="current_period_sales"
                            metricB="previous_period_sales"
                            metricALabel="Current Sales"
                            metricBLabel="Previous Sales"
                            getLabel={getBranchName}
                            valueFormatter={(value) =>
                                `${Number(value ?? 0).toLocaleString("en-US", {
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0,
                                })} EGP`
                            }
                            footer="* Compare sales side by side for each branch"
                            height={320}
                        />

                        <ReportDonutCard
                            data={{
                                items: [
                                    { label: "Positive", total: positiveTrendCount },
                                    { label: "Negative", total: negativeTrendCount },
                                ],
                            }}
                            title="Trend distribution"
                            metric="total"
                            getLabel={(row) => row.label}
                            footer="* Based on branch trend"
                            height={320}
                        />
                    </div>
                </>
            )}

            <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>
                {shouldShowIntro ? (
                    <ApplyMessage message="Apply filters to load the branches growth analysis report." />
                ) : (
                    <div className="w-full">
                        <StatusHandler
                            refetch={refetch}
                            isLoading={isLoading}
                            error={error}
                            isEmpty={!isLoading && !error && allItems.length === 0}
                            loadingMessage="Loading branches growth analysis report"
                            errorMessage="Failed to load branches growth analysis report"
                        >
                            <Card>

                                <TableCard
                                    columns={columns}
                                    visibleColumns={visibleColumns}
                                    currentItems={pagedItems}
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
                        </StatusHandler>

                    </div>
                )}
            </div>
        </>
    );
}

export default BranchGrowthReport;