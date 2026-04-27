"use client";
import { useEffect, useMemo, useState } from "react";
import { ArrowUp } from "lucide-react";
import FilterRepots from "../../components/reportsFiltersCard";
import ReportKpiRow from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import TableCard from "@/app/[lang]/components/BaseTable/table";
import PaginationAllItems from "@/app/[lang]/components/Pagination";
import StatusHandler from "@/lib/StatusHandler";
import { useServerPagination } from "../../hooks/useServerPagination";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import { normalizeFilters, areFiltersEqual } from "../../components/utils/filterUtils";
import { formatNumber } from "../../components/reportStatsCard";
import ApplyMessage from "../../components/applyMessage";
import { Card } from "@/components/ui/card";
import BranchInsightsCard from "../../components/branchInsightsCard";
import { TablePageSizeSelect } from "../../components/tablePageSizeSelect";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import { useSortedColumn } from "../../hooks/useSortedColumn";
import { colLabel } from "../../components/utils/reportColumns";
function BranchAnalysisReport() {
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
    const endpoint = "/branch-analysis/analysis";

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
    const totalCustomersAll = Number(data?.total_customers_all ?? 0);
    const totalOrdersAll = Number(data?.total_orders_all ?? 0);
    const totalSalesAll = Number(data?.total_sales_all ?? 0);
 

            const { data: chartData, isFetching: isChartFetching } = useReportQuery({
                endpoint: "/branch-analysis/analysis/by-orders",
                filters: appliedFilters ?? {},
                enabled: hasApplied,
                extraParams: {
                    page: 1,
                    page_size: 5,
                },
                refetchKey,
            });
            const chartItems = chartData?.branches ?? [];
    const getBranchName = (row) =>
        row?.branch_name_en || row?.branch_name_ar || `Branch #${row?.branch_id ?? "-"}`;

    const money = (n) => {
        const x = Number(n ?? 0);
        return `${x.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })} EGP`;
    };

    const pct = (n) => `${Number(n ?? 0).toFixed(2)}%`;

    const sortedBySales = useMemo(() => {
        return [...allItems].sort(
            (a, b) => Number(b?.total_sales ?? 0) - Number(a?.total_sales ?? 0)
        );
    }, [allItems]);

    const sortedByOrders = useMemo(() => {
        return [...chartItems].sort(
            (a, b) => Number(b?.total_orders ?? 0) - Number(a?.total_orders ?? 0)
        );
    }, [chartItems]);

    const sortedByCustomers = useMemo(() => {
        return [...allItems].sort(
            (a, b) => Number(b?.unique_customers ?? 0) - Number(a?.unique_customers ?? 0)
        );
    }, [allItems]);

    const bestSalesBranch = sortedBySales[0] ?? null;
    const worstSalesBranch =
        [...sortedBySales].sort(
            (a, b) => Number(a?.total_sales ?? 0) - Number(b?.total_sales ?? 0)
        )[0] ?? null;

    const topOrdersBranch = sortedByOrders[0] ?? null;
    const topCustomersBranch = sortedByCustomers[0] ?? null;

    const avgOrdersPerBranch = useMemo(() => {
        if (!totalCount) return 0;
        return totalOrdersAll / totalCount;
    }, [totalCount, totalOrdersAll]);

    const avgSalesPerBranch = useMemo(() => {
        if (!totalCount) return 0;
        return totalSalesAll / totalCount;
    }, [totalCount, totalSalesAll]);

    const pagedItems = useMemo(() => {
        return [...allItems].sort(
            (a, b) => Number(b?.total_sales ?? 0) - Number(a?.total_sales ?? 0)
        );
    }, [allItems]);

    useEffect(() => {
        if (currentPage > pageCount - 1) setCurrentPage(0);
    }, [pageCount, currentPage]);

    const sortedBy = useSortedColumn(data);
    const columns = useMemo(() => {
        return [
            {
                key: "rank",
                label: <span className="flex items-center gap-1">Rank <ArrowUp size={14} /></span>,
                center: true,
                render: (row) => {
                    const rank = Number(row?.rank ?? 0);
                    return (
                        <span className="inline-flex items-center rounded-full border px-2 py-1 text-xs font-semibold">
                            #{rank || "-"}
                        </span>
                    );
                },
                exportValue: (row) => Number(row?.rank ?? 0),
            },
            {
                key: "branch_name_en",
                label: colLabel("Branch (EN)", "branch_name_en", sortedBy),
                render: (row) => row?.branch_name_en || "-",
                exportValue: (row) => row?.branch_name_en || "",
            },
            {
                key: "branch_name_ar",
                label: colLabel("Branch (AR)", "branch_name_ar", sortedBy),
                render: (row) => row?.branch_name_ar || "-",
                exportValue: (row) => row?.branch_name_ar || "",
            },
            {
                key: "unique_customers",
                label: colLabel("Customers", "unique_customers", sortedBy),
                center: true,
                render: (row) =>
                    Number(row?.unique_customers ?? 0).toLocaleString("en-US"),
                exportValue: (row) => Number(row?.unique_customers ?? 0),
            },
            {
                key: "customer_percentage",
                label: colLabel("Customers %", "customer_percentage", sortedBy),
                center: true,
                render: (row) => pct(row?.customer_percentage),
                exportValue: (row) => Number(row?.customer_percentage ?? 0),
            },
            {
                key: "total_orders",
                label: colLabel("Orders", "total_orders", sortedBy),
                center: true,
                render: (row) =>
                    Number(row?.total_orders ?? 0).toLocaleString("en-US"),
                exportValue: (row) => Number(row?.total_orders ?? 0),
            },
            {
                key: "order_percentage",
                label: colLabel("Orders %", "order_percentage", sortedBy),
                center: true,
                render: (row) => pct(row?.order_percentage),
                exportValue: (row) => Number(row?.order_percentage ?? 0),
            },
            {
                key: "total_sales",
                label: colLabel("Total Sales", "total_sales", sortedBy),
                center: true,
                render: (row) => money(row?.total_sales),
                exportValue: (row) => Number(row?.total_sales ?? 0),
            },
            {
                key: "sales_percentage",
                label: colLabel("Sales %", "sales_percentage", sortedBy),
                center: true,
                render: (row) => pct(row?.sales_percentage),
                exportValue: (row) => Number(row?.sales_percentage ?? 0),
            },
        ];
    }, [sortedBy]);

    const visibleColumns = useMemo(
        () => ({
            rank: true,
            branch_name_en: true,
            branch_name_ar: true,
            unique_customers: true,
            customer_percentage: true,
            total_orders: true,
            order_percentage: true,
            total_sales: true,
            sales_percentage: true,
        }),
        []
    );

    const exportConfig = useMemo(() => {
        return buildExportFromColumns({
            columns,
            visibleColumns,
            rows: sortedBySales,
            ctx: { data },
        });
    }, [columns, visibleColumns, sortedBySales, data]);

    const tiles = useMemo(() => {
        return [
            {
                key: "total-branches",
                icon: "🏢",
                label: "Total branches",
                value: formatNumber(totalCount),
            },
            {
                key: "total-customers",
                icon: "👥",
                label: "Total customers",
                value: formatNumber(totalCustomersAll),
            },
            {
                key: "total-orders",
                icon: "🧾",
                label: "Total orders",
                value: formatNumber(totalOrdersAll),
            },
            {
                key: "total-sales",
                icon: "💰",
                label: "Total sales",
                value: money(totalSalesAll),
            },
            {
                key: "best-performer",
                icon: "🏆",
                label: "Best performer",
                value: bestSalesBranch ? getBranchName(bestSalesBranch) : "-",
                sub: bestSalesBranch
                    ? `Sales: ${money(bestSalesBranch?.total_sales ?? 0)}`
                    : undefined,
            },
            {
                key: "worst-performer",
                icon: "📉",
                label: "Worst performer",
                value: worstSalesBranch ? getBranchName(worstSalesBranch) : "-",
                // sub: worstSalesBranch
                //     ? `Sales: ${money(worstSalesBranch?.total_sales ?? 0)}`
                //     : undefined,
            },
            // {
            //     key: "avg-orders-per-branch",
            //     icon: "📊",
            //     label: "Avg. orders / branch",
            //     value: formatNumber(avgOrdersPerBranch),
            // },
            // {
            //     key: "avg-sales-per-branch",
            //     icon: "💎",
            //     label: "Avg. sales / branch",
            //     value: money(avgSalesPerBranch),
            // },
        ];
    }, [
        totalCount,
        totalCustomersAll,
        totalOrdersAll,
        totalSalesAll,
        worstSalesBranch,
    ]);
console.log("totalCustomersAll",totalCustomersAll)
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
    const showCenteredState =
        shouldShowIntro || isLoading || !!error || (!isLoading && !error && allItems.length === 0);
    return (
        <>
            <FilterRepots
                exportConfig={{
                    ...exportConfig,
                    fileName: "branch-analysis-report",
                }}
                filters={draftFilters}
                setFilters={setDraftFilters}
                currentItems={sortedBySales}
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

                    <BranchInsightsCard
                        topSalesBranch={bestSalesBranch}
                        topOrdersBranch={topOrdersBranch}
                        topCustomersBranch={topCustomersBranch}
                        totalOrdersAll={totalOrdersAll}
                        totalCustomersAll={totalCustomersAll}
                        money={money}
                        getBranchName={getBranchName}
                    />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 my-2">
                        <ReportHorizontalBarChartCard
                            data={{ items: sortedBySales }}
                            title="Total sales by branch"
                            metric="total_sales"
                            getLabel={getBranchName}
                            valueLabel="Total Sales"
                            footer="* Sorted by total sales"
                            height={320}
                        />

                        <ReportHorizontalBarChartCard
                            data={{ items: sortedByOrders }}
                            title="Total orders by branch"
                            metric="total_orders"
                            getLabel={getBranchName}
                            valueLabel="Total Orders"
                            footer="* Sorted by total orders"
                            height={320}
                        />
                    </div>
                </>
            )}

            <div className={`flex items-center justify-center ${showCenteredState ? 'min-h-[260px]' : ''}`}>
                {shouldShowIntro ? (
                    <ApplyMessage message="Apply filters to load the branches analysis report." />
                ) : (
                    <div className="w-full">
                        <StatusHandler
                            refetch={refetch}
                            isLoading={isLoading}
                            error={error}
                            isEmpty={!isLoading && !error && allItems.length === 0}
                            loadingMessage="Loading branch analysis report"
                            errorMessage="Failed to load branch analysis report"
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

export default BranchAnalysisReport;