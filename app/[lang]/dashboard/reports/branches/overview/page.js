"use client";
import { useEffect, useMemo, useState } from "react";
import FilterRepots from "../../components/reportsFiltersCard";
import ReportKpiRow from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportScatterBubbleChartCard from "../../components/reportScatterBubbleChartCard";
import TableCard from "@/app/[lang]/components/BaseTable/table";
import PaginationAllItems from "@/app/[lang]/components/Pagination";
import StatusHandler from "@/lib/StatusHandler";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import { normalizeFilters } from "../../components/filterUtils";
import { areFiltersEqual } from "../../components/filterUtils";
import { formatNumber } from "../../components/reportStatsCard";
import ApplyMessage from "../../components/applyMessage";
import ReportDonutCard from "../../components/donutChart";
import ReportDivergingBarChartCard from "../../components/reportDivergingBarChartCard";
import ReportVerticalBarChartCard from "../../components/reportVerticalBarChartCard";
import ReportGroupedBarChartCard from "../../components/reportGroupedBarChartCard";
import BranchOverviewInsightsCard from "../../components/branchOverviewInsightsCard";

function BranchOverviewReport() {
    const [draftFilters, setDraftFilters] = useState({
        dateFrom: "",
        dateTo: "",
        restaurantId: "",
        areaId: "",
        branchId: "",
        limit: "",
    });

    const [appliedFilters, setAppliedFilters] = useState(null);

    const hasApplied = appliedFilters !== null;
    const endpoint = "/branch-reports/overview";

    const { data, isLoading, error, refetch } = useReportQuery({
        endpoint,
        filters: appliedFilters ?? {},
        enabled: hasApplied,
    });

    const bestSelling = data?.best_selling ?? {};
    const comparison = data?.comparison ?? {};
    const growth = data?.growth ?? {};

    const bestSellingBranches = bestSelling?.branches ?? [];
    const comparisonBranches = comparison?.branches ?? [];
    const growthBranches = growth?.branches ?? [];

    const money = (n) => {
        const x = Number(n ?? 0);
        return `${x.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })} EGP`;
    };

    const pct = (n) => `${Number(n ?? 0).toFixed(2)}%`;

    const getBranchName = (branch) => {
        return (
            branch?.branch_name_en ||
            branch?.branch_name_ar ||
            `Branch #${branch?.branch_id ?? "-"}`
        );
    };

    const mergedBranches = useMemo(() => {
        const map = new Map();

        bestSellingBranches.forEach((branch) => {
            const id = String(branch?.branch_id ?? "");
            if (!id) return;

            map.set(id, {
                branch_id: branch.branch_id,
                branch_name_en: branch.branch_name_en,
                branch_name_ar: branch.branch_name_ar,
                address_en: branch.address_en,
                address_ar: branch.address_ar,
                status: branch.status,
                total_orders: Number(branch.total_orders ?? 0),
                total_sales: Number(branch.total_sales ?? 0),
                rank: branch.rank,
            });
        });

        comparisonBranches.forEach((branch) => {
            const id = String(branch?.branch_id ?? "");
            if (!id) return;

            const prev = map.get(id) ?? {};
            map.set(id, {
                ...prev,
                ...branch,
                total_orders: Number(branch.total_orders ?? prev.total_orders ?? 0),
                total_sales: Number(branch.total_sales ?? prev.total_sales ?? 0),
                average_check: Number(branch.average_check ?? 0),
                percentage_of_total: Number(branch.percentage_of_total ?? 0),
            });
        });

        growthBranches.forEach((branch) => {
            const id = String(branch?.branch_id ?? "");
            if (!id) return;

            const prev = map.get(id) ?? {};
            map.set(id, {
                ...prev,
                ...branch,
                current_period_sales: Number(branch.current_period_sales ?? 0),
                previous_period_sales: Number(branch.previous_period_sales ?? 0),
                sales_growth_percentage: Number(branch.sales_growth_percentage ?? 0),
                current_period_orders: Number(branch.current_period_orders ?? 0),
                previous_period_orders: Number(branch.previous_period_orders ?? 0),
                orders_growth_percentage: Number(branch.orders_growth_percentage ?? 0),
                trend: branch.trend,
            });
        });

        return Array.from(map.values());
    }, [bestSellingBranches, comparisonBranches, growthBranches]);

    const sortedBySales = useMemo(() => {
        return [...comparisonBranches].sort(
            (a, b) => Number(b?.total_sales ?? 0) - Number(a?.total_sales ?? 0)
        );
    }, [comparisonBranches]);

    const sortedByOrders = useMemo(() => {
        return [...comparisonBranches].sort(
            (a, b) => Number(b?.total_orders ?? 0) - Number(a?.total_orders ?? 0)
        );
    }, [comparisonBranches]);

    const sortedByAverageCheck = useMemo(() => {
        return [...comparisonBranches].sort(
            (a, b) => Number(b?.average_check ?? 0) - Number(a?.average_check ?? 0)
        );
    }, [comparisonBranches]);

    const sortedBySalesGrowth = useMemo(() => {
        return [...growthBranches].sort(
            (a, b) =>
                Number(b?.sales_growth_percentage ?? 0) -
                Number(a?.sales_growth_percentage ?? 0)
        );
    }, [growthBranches]);

    const topSalesBranch = sortedBySales[0];
    const topOrdersBranch = sortedByOrders[0];
    const topAverageCheckBranch = sortedByAverageCheck[0];
    const bestGrowthBranch = sortedBySalesGrowth[0];
    const worstGrowthBranch = sortedBySalesGrowth[sortedBySalesGrowth.length - 1];

    const salesContributionItems = useMemo(() => {
        const topFive = [...sortedBySales].slice(0, 5);
        const rest = [...sortedBySales].slice(5);

        if (!rest.length) return topFive;

        const othersSales = rest.reduce(
            (sum, item) => sum + Number(item?.total_sales ?? 0),
            0
        );

        return [
            ...topFive,
            {
                branch_id: "others",
                branch_name_en: "Others",
                total_sales: othersSales,
            },
        ];
    }, [sortedBySales]);

    const tiles = useMemo(() => {
        return [
            {
                key: "total-branches",
                icon: "🏬",
                label: "Compared branches",
                value: formatNumber(comparison?.total_branches ?? 0),
            },
            {
                key: "grand-total-sales",
                icon: "💰",
                label: "Grand total sales",
                value: money(bestSelling?.grand_total_sales ?? comparison?.total_all_sales ?? 0),
            },
            {
                key: "grand-total-orders",
                icon: "🧾",
                label: "Grand total orders",
                value: formatNumber(bestSelling?.grand_total_orders ?? comparison?.total_all_orders ?? 0),
            },
            {
                key: "overall-average-check",
                icon: "📊",
                label: "Overall average check",
                value: money(comparison?.overall_average_check ?? 0),
            },
            {
                key: "top-performer",
                icon: "🏆",
                label: "Top performer",
                value: comparison?.top_performer || getBranchName(topSalesBranch),
                sub: topSalesBranch
                    ? `Sales: ${money(topSalesBranch?.total_sales ?? 0)}`
                    : undefined,
            },
            {
                key: "best-growth",
                icon: "📈",
                label: "Best growth",
                value: growth?.best_performer || getBranchName(bestGrowthBranch),
                sub: bestGrowthBranch
                    ? pct(bestGrowthBranch?.sales_growth_percentage ?? 0)
                    : undefined,
            },
            {
                key: "worst-growth",
                icon: "📉",
                label: "Worst growth",
                value: growth?.worst_performer || getBranchName(worstGrowthBranch),
                sub: worstGrowthBranch
                    ? pct(worstGrowthBranch?.sales_growth_percentage ?? 0)
                    : undefined,
            },
            {
                key: "avg-sales-growth",
                icon: "🚀",
                label: "Avg sales growth",
                value: pct(growth?.average_sales_growth ?? 0),
            },
            {
                key: "avg-orders-growth",
                icon: "📦",
                label: "Avg orders growth",
                value: pct(growth?.average_orders_growth ?? 0),
            },
        ];
    }, [
        bestSelling,
        comparison,
        growth,
        topSalesBranch,
        bestGrowthBranch,
        worstGrowthBranch,
    ]);

    const isDirty = useMemo(() => {
        if (appliedFilters === null) return true;
        return !areFiltersEqual(draftFilters, appliedFilters);
    }, [draftFilters, appliedFilters]);

    const handleApply = () => {
        const next = normalizeFilters(draftFilters);
        setAppliedFilters(next);
    };

    const handleReset = () => {
        const empty = {
            dateFrom: "",
            dateTo: "",
            restaurantId: "",
            areaId: "",
            branchId: "",
            limit: "",
        };
        setDraftFilters(empty);
        setAppliedFilters(null);
    };

    const showIntro = !hasApplied;
    const hasData =
        hasApplied &&
        !isLoading &&
        !error &&
        (comparisonBranches.length > 0 ||
            bestSellingBranches.length > 0 ||
            growthBranches.length > 0);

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
            />

            {hasData && <ReportKpiRow tiles={tiles} />}

            <div className="min-h-[260px] flex items-center justify-center">
                {showIntro ? (
                    <ApplyMessage />
                ) : (
                    <div className="w-full">
                        <StatusHandler
                            refetch={refetch}
                            isLoading={isLoading}
                            error={error}
                            isEmpty={!isLoading && !error && !hasData}
                            loadingMessage="Loading branch overview"
                            errorMessage="Failed to load branch overview"
                        >
                            <div className="space-y-4">
                                {hasData && (
                                    <>
                                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                                            <ReportHorizontalBarChartCard
                                                data={{ items: sortedBySales }}
                                                title="Branch sales comparison"
                                                metric="total_sales"
                                                getLabel={getBranchName}
                                                valueLabel="Total Sales"
                                                footer="* Sorted by total sales"
                                                height={340}
                                            />

                                            <ReportVerticalBarChartCard
                                                data={{ items: sortedByOrders }}
                                                title="Orders by branch"
                                                metric="total_orders"
                                                getLabel={getBranchName}
                                                valueLabel="Orders Count"
                                                footer="* Sorted by total orders"
                                                height={340}
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                                            <ReportHorizontalBarChartCard
                                                data={{ items: salesContributionItems }}
                                                title="Sales distribution by branch"
                                                metric="total_sales"
                                                getLabel={getBranchName}
                                                variant="donut"
                                                valueLabel="Sales Share"
                                                footer="* Top 5 branches + Others"
                                                height={340}
                                            />

                                            <ReportScatterBubbleChartCard
                                                data={{ items: mergedBranches }}
                                                title="Performance matrix"
                                                xKey="total_orders"
                                                yKey="average_check"
                                                zKey="total_sales"
                                                getLabel={getBranchName}
                                                xLabel="Orders"
                                                yLabel="Average Check"
                                                zLabel="Total Sales"
                                                height={340}
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                                            <ReportGroupedBarChartCard
                                                data={{ items: growthBranches }}
                                                title="Sales: current vs previous period"
                                                getLabel={getBranchName}
                                                bars={[
                                                    {
                                                        key: "current_period_sales",
                                                        name: "Current Sales",
                                                    },
                                                    {
                                                        key: "previous_period_sales",
                                                        name: "Previous Sales",
                                                    },
                                                ]}
                                                footer="* Comparing branch sales across two periods"
                                                height={360}
                                            />

                                            <ReportGroupedBarChartCard
                                                data={{ items: growthBranches }}
                                                title="Orders: current vs previous period"
                                                getLabel={getBranchName}
                                                bars={[
                                                    {
                                                        key: "current_period_orders",
                                                        name: "Current Orders",
                                                    },
                                                    {
                                                        key: "previous_period_orders",
                                                        name: "Previous Orders",
                                                    },
                                                ]}
                                                footer="* Comparing branch orders across two periods"
                                                height={360}
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                                            <ReportDivergingBarChartCard
                                                data={{ items: growthBranches }}
                                                title="Sales growth by branch"
                                                metric="sales_growth_percentage"
                                                getLabel={getBranchName}
                                                positiveLabel="Growth"
                                                negativeLabel="Decline"
                                                footer="* Positive vs negative sales growth"
                                                height={360}
                                            />

                                            <BranchOverviewInsightsCard
                                                comparisonBranches={comparisonBranches}
                                                growthBranches={growthBranches}
                                                getBranchName={getBranchName}
                                                money={money}
                                                pct={pct}
                                                topSalesBranch={topSalesBranch}
                                                topOrdersBranch={topOrdersBranch}
                                                topAverageCheckBranch={topAverageCheckBranch}
                                                bestGrowthBranch={bestGrowthBranch}
                                                worstGrowthBranch={worstGrowthBranch}
                                            />
                                        </div>
                                    </>
                                )}
                            </div>
                        </StatusHandler>
                    </div>
                )}
            </div>
        </>
    );
}

export default BranchOverviewReport;