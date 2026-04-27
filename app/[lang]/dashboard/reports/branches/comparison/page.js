"use client";
import { useEffect, useMemo, useState } from "react";
import FilterRepots from "../../components/reportsFiltersCard";
import ReportKpiRow from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportScatterBubbleChartCard from "../../components/reportScatterBubbleChartCard";
import TableCard from "@/app/[lang]/components/BaseTable/table";
import PaginationAllItems from "@/app/[lang]/components/Pagination";
import StatusHandler from "@/lib/StatusHandler";
import { useServerPagination } from "../../hooks/useServerPagination";
import { useSortedColumn } from "../../hooks/useSortedColumn";
import { colLabel } from "../../components/utils/reportColumns";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import { normalizeFilters } from "../../components/utils/filterUtils";
import { areFiltersEqual } from "../../components/utils/filterUtils";
import { formatNumber } from "../../components/reportStatsCard";
import ApplyMessage from "../../components/applyMessage";
import { Card } from "@/components/ui/card";
import ReportDonutCard from "../../components/donutChart";
import { TablePageSizeSelect } from "../../components/tablePageSizeSelect";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
function BranchComparisonReport() {
    const [draftFilters, setDraftFilters] = useState({
        dateFrom: "",
        dateTo: "",
        restaurantId: "",
        areaId: "",
        branchId: "",
    });

    const [appliedFilters, setAppliedFilters] = useState(null);
    const [pageSize, setPageSize] = useState(10);
    const [refetchKey, setRefetchKey] = useState(0);

    const hasApplied = appliedFilters !== null;
    const endpoint = "/branch-reports/comparison";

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
    } = useServerPagination({
        endpoint,
        appliedFilters: appliedFilters ? { ...appliedFilters } : null,
        hasApplied,
        refetchKey,
        pageSize,
        itemsKey: "branches",
    });

    const totalCount = Number(data?.total_branches ?? allItems.length);
    const sortedBy = useSortedColumn(data);
    const { data: summaryData } = useReportQuery({
        endpoint: "/branch-analysis/analysis/by-orders",
        filters: appliedFilters ?? {},
        enabled: hasApplied,
        extraParams: { page: 1, page_size: 5 },
        refetchKey,
    });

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

    const rankedBranches = useMemo(() => {
        return [...allItems]
            .sort((a, b) => Number(b?.total_sales ?? 0) - Number(a?.total_sales ?? 0))
            .map((item, index) => ({
                ...item,
                sales_rank: index + 1,
            }));
    }, [allItems]);


    const columns = useMemo(() => {
        return [
            // {
            //     key: "sales_rank",
            //     label: "Rank",
            //     center: true,
            //     render: (row) => (
            //         <span className="inline-flex items-center rounded-full border px-2 py-1 text-xs font-semibold">
            //             #{row.sales_rank ?? "-"}
            //         </span>
            //     ),
            //     exportValue: (row) => row.sales_rank ?? "",
            // },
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
                key: "total_orders",
                label: colLabel("Orders", "total_orders", sortedBy),
                center: true,
                render: (row) =>
                    Number(row.total_orders ?? 0).toLocaleString("en-US"),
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
                key: "average_check",
                label: colLabel("Average Check", "average_check", sortedBy),
                center: true,
                render: (row) => money(row.average_check),
                exportValue: (row) => Number(row.average_check ?? 0),
            },
            {
                key: "percentage_of_total",
                label: colLabel("% of Total", "percentage_of_total", sortedBy),
                center: true,
                render: (row) => pct(row.percentage_of_total),
                exportValue: (row) => Number(row.percentage_of_total ?? 0),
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
            // sales_rank: true,
            branch_name_en: true,
            address_en: true,
            total_orders: true,
            total_sales: true,
            average_check: true,
            percentage_of_total: true,
            status: true,
        }),
        []
    );

    const tiles = useMemo(() => [
        {
            key: "total-branches",
            icon: "🏢",
            label: "Total branches",
            value: formatNumber(data?.total_branches ?? 0), 
        },
        {
            key: "total-sales",
            icon: "💰",
            label: "Total sales",
            value: money(data?.total_all_sales ?? 0), 
        },
        {
            key: "total-orders",
            icon: "🧾",
            label: "Total orders",
            value: formatNumber(data?.total_all_orders ?? 0), 
        },
        {
            key: "overall-avg-check",
            icon: "📊",
            label: "Overall avg. check",
            value: money(data?.overall_average_check ?? 0),
        },
        {
            key: "best-performer",
            icon: "🏆",
            label: "Best performer",
            value: summaryData?.best_performer ?? "-", 
        },
        {
            key: "worst-performer",
            icon: "📉",
            label: "Worst performer",
            value: summaryData?.worst_performer ?? "-", 
        },
        //        {
        //     key: "avg-orders-per-branch",
        //     icon: "📦",
        //     label: "Avg. orders / branch",
        //     value: formatNumber(
        //         (summaryData?.total_orders_all ?? 0) / (summaryData?.total_branches || 1)
        //     ),
        // },
        // {
        //     key: "avg-sales-per-branch",
        //     icon: "💎",
        //     label: "Avg. sales / branch",
        //     value: money(
        //         (summaryData?.total_sales_all ?? 0) / (summaryData?.total_branches || 1)
        //     ),
        // },
    ], [data, summaryData]);
    // const tiles = useMemo(() => {
    //     return [
    //         {
    //             key: "total-branches",
    //             icon: "🏬",
    //             label: "Total branches",
    //             value: formatNumber(data?.total_branches ?? 0),
    //         },
    //         {
    //             key: "total-orders",
    //             icon: "🧾",
    //             label: "Total orders",
    //             value: formatNumber(data?.total_all_orders ?? 0),
    //         },
    //         {
    //             key: "total-sales",
    //             icon: "💰",
    //             label: "Total sales",
    //             value: money(data?.total_all_sales ?? 0),
    //         },
    //         {
    //             key: "overall-average-check",
    //             icon: "📊",
    //             label: "Overall average check",
    //             value: money(data?.overall_average_check ?? 0),
    //         },
    //         {
    //             key: "top-performer",
    //             icon: "🏆",
    //             label: "Top performer",
    //             value: topPerformerItem ? getBranchName(topPerformerItem) : "-",
    //             // sub: topPerformerItem
    //             //     ? `${pct(topPerformerItem?.percentage_of_total ?? 0)} of total sales`
    //             //     : undefined,
    //         },
    //         {
    //             key: "highest-orders-branch",
    //             icon: "📦",
    //             label: "Highest orders",
    //             value: highestOrdersBranch ? getBranchName(highestOrdersBranch) : "-",
    //             sub: highestOrdersBranch
    //                 ? `Orders: ${formatNumber(highestOrdersBranch?.total_orders ?? 0)}`
    //                 : undefined,
    //         },
    //         {
    //             key: "highest-average-check",
    //             icon: "🧮",
    //             label: "Highest average check",
    //             value: highestAverageCheckBranch
    //                 ? money(highestAverageCheckBranch?.average_check ?? 0)
    //                 : "-",
    //             sub: highestAverageCheckBranch
    //                 ? getBranchName(highestAverageCheckBranch)
    //                 : undefined,
    //         },
    //         {
    //             key: "largest-sales-share",
    //             icon: "🎯",
    //             label: "Largest sales share",
    //             value: largestShareBranch
    //                 ? pct(largestShareBranch?.percentage_of_total ?? 0)
    //                 : "-",
    //             sub: largestShareBranch ? getBranchName(largestShareBranch) : undefined,
    //         },
    //     ];
    // }, [
    //     data,
    //     topPerformerItem,
    //     highestOrdersBranch,
    //     highestAverageCheckBranch,
    //     largestShareBranch,
    // ]);

    const topBranchesBySales = useMemo(() => {
        return [...rankedBranches].slice(0, 10);
    }, [rankedBranches]);

    const topBranchesByOrders = useMemo(() => {
        return [...allItems]
            .sort((a, b) => Number(b?.total_orders ?? 0) - Number(a?.total_orders ?? 0))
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
                    fileName: "branch-comparison-report",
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

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
                        <ReportHorizontalBarChartCard
                            data={{ items: topBranchesBySales }}
                            title="Branches by total sales"
                            metric="total_sales"
                            getLabel={getBranchName}
                            valueLabel="Total Sales"
                            footer="* Sorted by total sales"
                            height={320}
                        />

                        <ReportDonutCard
                            data={{ items: allItems }}
                            title="Sales distribution by branch"
                            metric="total_sales"
                            getLabel={getBranchName}
                            footer="* Metric: Total Sales"
                            height={320}
                        />
                    </div>

                    {/* <div className="grid grid-cols-1 gap-3 mb-3">
                        <ReportHorizontalBarChartCard
                            data={{ items: topBranchesByOrders }}
                            title="Branches by total orders"
                            metric="total_orders"
                            getLabel={getBranchName}
                            valueLabel="Orders"
                            footer="* Sorted by total orders"
                            height={320}
                        />
                    </div> */}
                </>
            )}

            <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>
                {shouldShowIntro ? (
                    <ApplyMessage message="Apply filters to load the branches comparison report." />
                ) : (
                    <div className="w-full">
                        <StatusHandler
                            refetch={refetch}
                            isLoading={isLoading}
                            error={error}
                            isEmpty={!isLoading && !error && allItems.length === 0}
                            loadingMessage="Loading branches comparison report"
                            errorMessage="Failed to load branches comparison report"
                        >
                            <Card>
                                <TableCard
                                    columns={columns}
                                    visibleColumns={visibleColumns}
                                    currentItems={allItems}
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

export default BranchComparisonReport;