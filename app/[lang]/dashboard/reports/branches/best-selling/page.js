"use client";
import { useEffect, useMemo, useState } from "react";
import { ArrowUp } from "lucide-react";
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
import { Card } from "@/components/ui/card";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import { useSortedColumn } from "../../hooks/useSortedColumn";
import { colLabel } from "../../components/utils/reportColumns";
function BestSellingBranches() {
    const DEFAULT_FETCH_LIMIT = 50;

    const [draftFilters, setDraftFilters] = useState({
        dateFrom: "",
        dateTo: "",
        restaurantId: "",
        areaId: "",
        branchId: "",
    });

    const [appliedFilters, setAppliedFilters] = useState(null);
    const [refetchKey, setRefetchKey] = useState(0);

    const hasApplied = appliedFilters !== null;
    const [pageSize, setPageSize] = useState(10);

    const endpoint = "/branch-reports/best-selling";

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
  const { data: summaryData } = useReportQuery({
        endpoint: "/branch-analysis/analysis/by-orders",
        filters: appliedFilters ?? {},
        enabled: hasApplied,
        extraParams: { page: 1, page_size: 5 },
        refetchKey,
    });

    const pagedItems = useMemo(() => allItems, [allItems]);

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
        return `${x.toFixed(1)}%`;
    };

    const getBranchName = (row) =>
        row?.branch_name_en || row?.branch_name_ar || `Branch #${row?.branch_id ?? "-"}`;

    const getAddress = (row) => row?.address_en || row?.address_ar || "-";

    const getStatusLabel = (status) => {
        const value = String(status ?? "").trim();
        if (value === "1") return "Active";
        if (value === "0") return "Inactive";
        return "Unknown";
    };

    const grandTotalSales = Number(data?.grand_total_sales ?? 0);
    const grandTotalOrders = Number(data?.grand_total_orders ?? 0);

    const branchesWithMetrics = useMemo(() => {
        return allItems.map((branch) => {
            const totalSales = Number(branch?.total_sales ?? 0);
            const totalOrders = Number(branch?.total_orders ?? 0);

            const average_check = totalOrders > 0 ? totalSales / totalOrders : 0;
            const orders_share = grandTotalOrders > 0 ? (totalOrders / grandTotalOrders) * 100 : 0;
            const sales_share = grandTotalSales > 0 ? (totalSales / grandTotalSales) * 100 : 0;
            const share_delta = sales_share - orders_share;

            return {
                ...branch,
                average_check,
                orders_share,
                sales_share,
                share_delta,
            };
        });
    }, [allItems, grandTotalSales, grandTotalOrders]);

    const sortedBy = useSortedColumn(data);
    const columns = useMemo(
        () => [
            {
                key: "rank",
                label: <span className="flex items-center gap-1">Rank <ArrowUp size={14} /></span>,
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
                key: "branch_name_ar",
                label: colLabel("Branch (AR)", "branch_name_ar", sortedBy),
                render: (row) => row.branch_name_ar || "-",
                exportValue: (row) => row.branch_name_ar || "",
            },
            {
                key: "branch_name_en",
                label: colLabel("Branch (EN)", "branch_name_en", sortedBy),
                render: (row) => row.branch_name_en || "-",
                exportValue: (row) => row.branch_name_en || "",
            },
            {
                key: "address",
                label: colLabel("Address", "address", sortedBy),
                render: (row) => getAddress(row),
                exportValue: (row) => getAddress(row),
            },
            {
                key: "status",
                label: colLabel("Status", "status", sortedBy),
                center: true,
                render: (row) => {
                    const label = getStatusLabel(row.status);
                    const isActive = label === "Active";

                    return (
                        <span
                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold border ${isActive
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-slate-50 text-slate-700 border-slate-200"
                                }`}
                        >
                            {label}
                        </span>
                    );
                },
                exportValue: (row) => getStatusLabel(row.status),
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
                key: "average_check",
                label: colLabel("Average Check", "average_check", sortedBy),
                center: true,
                render: (row) => money(row.average_check),
                exportValue: (row) => Number(row.average_check ?? 0),
            },
            {
                key: "orders_share",
                label: colLabel("Orders Share", "orders_share", sortedBy),
                center: true,
                render: (row) => pct(row.orders_share ?? 0),
                exportValue: (row) => Number(row.orders_share ?? 0),
            },
            {
                key: "sales_share",
                label: colLabel("Sales Share", "sales_share", sortedBy),
                center: true,
                render: (row) => pct(row.sales_share ?? 0),
                exportValue: (row) => Number(row.sales_share ?? 0),
            },
            {
                key: "share_delta",
                label: colLabel("Share Delta", "share_delta", sortedBy),
                center: true,
                render: (row) => {
                    const value = Number(row.share_delta ?? 0);
                    const positive = value > 0;
                    const neutral = Math.abs(value) < 0.01;

                    return (
                        <span
                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold border ${neutral
                                ? "bg-sky-50 text-sky-700 border-sky-200"
                                : positive
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : "bg-orange-50 text-orange-700 border-orange-200"
                                }`}
                        >
                            {value > 0 ? "+" : ""}
                            {value.toFixed(1)}%
                        </span>
                    );
                },
                exportValue: (row) => Number(row.share_delta ?? 0),
            },
        ],
        [sortedBy]
    );

    const visibleColumns = useMemo(
        () => ({
            rank: true,
            branch_name_ar: true,
            branch_name_en: true,
            address: true,
            status: true,
            total_orders: true,
            total_sales: true,
            average_check: true,
            orders_share: true,
            sales_share: true,
            share_delta: true,
        }),
        []
    );

    const exportConfig = useMemo(() => {
        return buildExportFromColumns({
            columns,
            visibleColumns,
            rows: branchesWithMetrics,
            ctx: { data },
        });
    }, [columns, visibleColumns, branchesWithMetrics, data]);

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

    const sortedBySales = useMemo(() => {
        return [...branchesWithMetrics].sort(
            (a, b) => Number(b?.total_sales ?? 0) - Number(a?.total_sales ?? 0)
        );
    }, [branchesWithMetrics]);

    const sortedByAverageCheck = useMemo(() => {
        return [...branchesWithMetrics].sort(
            (a, b) => Number(b?.average_check ?? 0) - Number(a?.average_check ?? 0)
        );
    }, [branchesWithMetrics]);

    const top10BySales = useMemo(() => sortedBySales.slice(0, 10), [sortedBySales]);
    const top10ByAverageCheck = useMemo(
        () => sortedByAverageCheck.slice(0, 10),
        [sortedByAverageCheck]
    );

    const topSalesBranch = sortedBySales[0];
    const topAvgCheckBranch = sortedByAverageCheck[0];
    const highestOrdersBranch = useMemo(() => {
        return [...branchesWithMetrics].sort(
            (a, b) => Number(b?.total_orders ?? 0) - Number(a?.total_orders ?? 0)
        )[0];
    }, [branchesWithMetrics]);

    const activeBranchesCount = useMemo(() => {
        return branchesWithMetrics.filter((item) => String(item?.status ?? "") === "1").length;
    }, [branchesWithMetrics]);

    const avgSalesPerBranch = totalCount > 0 ? grandTotalSales / totalCount : 0;
    const avgOrdersPerBranch = totalCount > 0 ? grandTotalOrders / totalCount : 0;
    const topBranchShare =
        grandTotalSales > 0
            ? (Number(topSalesBranch?.total_sales ?? 0) / grandTotalSales) * 100
            : 0;

    const tiles = useMemo(() => {
        return [
            {
                key: "ranked-branches",
                icon: "🏬",
                label: "Ranked branches",
                value: formatNumber(data?.total_branches ?? 0),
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
                value: formatNumber(data?.grand_total_orders ?? 0),
            },
            // {
            //     key: "avg-sales-per-branch",
            //     icon: "📊",
            //     label: "Avg. sales / branch",
            //     value: `${formatNumber(avgSalesPerBranch)} EGP`,
            // },
            // {
            //     key: "avg-orders-per-branch",
            //     icon: "📦",
            //     label: "Avg. orders / branch",
            //     value: formatNumber(avgOrdersPerBranch),
            // },
            {
                key: "top-branch",
                icon: "🏆",
                label: "Top branch",
                value: getBranchName(topSalesBranch),
                sub: `${formatNumber(topSalesBranch?.total_sales ?? 0)} EGP`,
            },  
            // {
            //     key: "highest-average-check",
            //     icon: "💎",
            //     label: "Highest average check",
            //     value: money(topAvgCheckBranch?.average_check ?? 0),
            //     sub: getBranchName(topAvgCheckBranch),
            // },
            // {
            //     key: "highest-orders-branch",
            //     icon: "🚀",
            //     label: "Highest orders branch",
            //     value: getBranchName(highestOrdersBranch),
            //     sub: `Orders: ${formatNumber(highestOrdersBranch?.total_orders ?? 0)}`,
            // },
            // {
            //     key: "top-branch-share",
            //     icon: "🎯",
            //     label: "Top branch share",
            //     value: `${topBranchShare.toFixed(1)}%`,
            //     sub: getBranchName(topSalesBranch),
            // },
            // {
            //     key: "active-branches",
            //     icon: "✅",
            //     label: "Active branches",
            //     value: formatNumber(activeBranchesCount),
            // },
        ];
    }, [
        totalCount,
        grandTotalSales,
        grandTotalOrders,
        avgSalesPerBranch,
        avgOrdersPerBranch,
        topSalesBranch,
        topAvgCheckBranch,
        highestOrdersBranch,
        topBranchShare,
        activeBranchesCount,
    ]);

    const hasData = hasApplied && !isLoading && !error && (allItems.length > 0 || isFetching);
    const shouldShowIntro = !hasApplied;
    const showCenteredState =
        shouldShowIntro || isLoading || !!error || (!isLoading && !error && allItems.length === 0);
    return (
        <>
            <FilterRepots
                exportConfig={{
                    ...exportConfig,
                    fileName: "best-selling-branches",
                }}
                filters={draftFilters}
                setFilters={setDraftFilters}
                currentItems={branchesWithMetrics}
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

                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-3 mb-3">
                        <ReportHorizontalBarChartCard
                            data={{ items: top10BySales }}
                            title="Top branches by total sales"
                            metric="total_sales"
                            getLabel={getBranchName}
                            valueLabel="Total Sales"
                            footer="* Sorted by total sales"
                            height={320}
                        />

                        <ReportHorizontalBarChartCard
                            data={{ items: top10ByAverageCheck }}
                            title="Top branches by average check"
                            metric="average_check"
                            getLabel={getBranchName}
                            valueLabel="Average Check"
                            footer="* Sorted by average check"
                            height={320}
                        />

                        <ReportScatterBubbleChartCard
                            data={{ items: branchesWithMetrics }}
                            title="Orders Share vs Sales Share"
                            xMetric="orders_share"
                            yMetric="sales_share"
                            zMetric="total_sales"
                            getLabel={getBranchName}
                            xLabel="Orders Share %"
                            yLabel="Sales Share %"
                            zLabel="Bubble size = Total Sales"
                            height={320}
                            footer="Above the balance line = stronger value per order • Below it = lower value per order"
                        />
                    </div>
                </>
            )}

            <div className={`flex items-center justify-center ${showCenteredState ? 'min-h-[260px]' : ''}`}>
                {shouldShowIntro ? (
                    <ApplyMessage message="Apply filters to load the branches best-selling report." />
                ) : (
                    <div className="w-full">
                          <StatusHandler
                                refetch={refetch}
                                isLoading={isLoading}
                                error={error}
                                isEmpty={!isLoading && !error && allItems.length === 0}
                                loadingMessage="Loading branches best-selling report"
                                errorMessage="Failed to load branches best-selling report"
                            >
                        <Card>
                          
                                <TableCard
                                    columns={columns}
                                    visibleColumns={visibleColumns}
                                    currentItems={pagedItems.map((row, index) => {
                                        const totalSales = Number(row?.total_sales ?? 0);
                                        const totalOrders = Number(row?.total_orders ?? 0);

                                        return {
                                            ...row,
                                            rank: (currentPage * pageSize) + index + 1,
                                            average_check:
                                                totalOrders > 0 ? totalSales / totalOrders : 0,
                                            orders_share:
                                                grandTotalOrders > 0
                                                    ? (totalOrders / grandTotalOrders) * 100
                                                    : 0,
                                            sales_share:
                                                grandTotalSales > 0
                                                    ? (totalSales / grandTotalSales) * 100
                                                    : 0,
                                            share_delta:
                                                (grandTotalSales > 0
                                                    ? (totalSales / grandTotalSales) * 100
                                                    : 0) -
                                                (grandTotalOrders > 0
                                                    ? (totalOrders / grandTotalOrders) * 100
                                                    : 0),
                                        };
                                    })}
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
export default BestSellingBranches;