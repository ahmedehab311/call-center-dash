"use client";
import { useMemo, useState, useEffect } from "react";
import TableCard from "@/app/[lang]/components/BaseTable/table"
import PaginationAllItems from "@/app/[lang]/components/Pagination"
import StatusHandler from "@/lib/StatusHandler"
import FilterRepots from "../../components/reportsFiltersCard";
import { areFiltersEqual, normalizeFilters } from "../../components/utils/filterUtils";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import { useSortedColumn } from "../../hooks/useSortedColumn";
import { colLabel } from "../../components/utils/reportColumns";
import ReportKpiRow from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import ApplyMessage from "../../components/applyMessage";
import { Card } from "@/components/ui/card";
import { useServerPagination } from "../../hooks/useServerPagination";
import { TablePageSizeSelect } from "../../components/tablePageSizeSelect";
import { useAppSettings } from "@/provider/appSettingsProvider";
import { useParams } from "next/navigation";
import { getLocalizedField } from "../../components/utils/localizedField";
import { getDefaultReportFilters } from "../../components/utils/reportFilters";
function BestSellingItems() {
    const DEFAULT_FETCH_LIMIT = 10;
    const {lang } = useParams();

    const {formatNumber,
        formatMoney,
        formatPercent, businessDayStartTime } = useAppSettings();

    const [draftFilters, setDraftFilters] = useState(() =>
  getDefaultReportFilters(undefined, businessDayStartTime)
);

    const [appliedFilters, setAppliedFilters] = useState(null);
    // const [currentPage, setCurrentPage] = useState(0);
    const [refetchKey, setRefetchKey] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const hasApplied = appliedFilters !== null;
    const endpoint = "/item-sales/ranking"
    const {data, items, pageCount, currentPage, setCurrentPage, isLoading, isFetching, error, refetch } = useServerPagination({
        endpoint: endpoint,
        appliedFilters,
        hasApplied,
        refetchKey,
        pageSize,
        itemsKey: "items",
    });
    const allItems = items;
    const sortedBy = useSortedColumn(data);
    const {data: chartData } = useReportQuery({
        endpoint: "/item-sales/by-sales-value",
        filters: appliedFilters ?? {},
        enabled: hasApplied,
        extraParams: {
            page: 1,
            page_size: 5,
        },
        refetchKey,
    });
    const {data: chartDataSales } = useReportQuery({
        endpoint,
        filters: appliedFilters ?? {},
        enabled: hasApplied,
        extraParams: {
            page: 1,
            page_size: 10,
        },
        refetchKey,
    });
    const chartItems = chartData?.items ?? [];
    const chartItemsForSales = chartDataSales?.items ?? [];
    const totalCount = Number(data?.total_count ?? allItems.length);

    const columns = useMemo(
        () => [
            {
                key: "item_rank",
                label: colLabel("Rank", "item_rank", sortedBy),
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
                key: "item_name",
                label: colLabel(lang === "ar" ? "الصنف" : "Item", "item_name", sortedBy),
                render: (row) => getLocalizedField(row, "item_name", lang, "-"),
                exportValue: (row) => getLocalizedField(row, "item_name", lang, "-"),
            },
            {
                key: "unit_price",
                label: colLabel("Unit Price", "unit_price", sortedBy),
                center: true,
                render: (row) => formatMoney(row.unit_price),
            },
            {
                key: "total_sold",
                label: colLabel("Qty Sold", "total_sold", sortedBy),
                center: true,
                render: (row) => formatNumber(row.total_sold),
            },
            {
                key: "total_sales",
                label: colLabel("Total Sales", "total_sales", sortedBy),
                center: true,
                render: (row) => formatMoney(row.total_sales),
            },
            {
                key: "pct_of_total",
                label: colLabel("% of Total", "pct_of_total", sortedBy),
                center: true,
                render: (row) => {
                    const grand = Number(data?.grand_total_sales ?? 0);
                    const sales = Number(row.total_sales ?? 0);
                    const p = grand > 0 ? sales / grand : 0;
                    return formatPercent(p);
                },
            },
        ],
        [data, sortedBy, lang]
    );
    const visibleColumns = useMemo(
        () => ({
            item_rank: true,
            item_name: true,
            unit_price: true,
            total_sold: true,
            total_sales: true,
            pct_of_total: true,
        }),
        []
    );
    const tiles = useMemo(() => {
        const bestSeller = [...allItems].sort(
            (a, b) => Number(b?.total_sold ?? 0) - Number(a?.total_sold ?? 0)
        )[0];

        const topRevenueItem = [...allItems].sort(
            (a, b) => Number(b?.total_sales ?? 0) - Number(a?.total_sales ?? 0)
        )[0];

        const highestPriceItem = [...allItems].sort(
            (a, b) => Number(b?.unit_price ?? 0) - Number(a?.unit_price ?? 0)
        )[0];

        const totalUnitsSold = allItems.reduce(
            (sum, item) => sum + Number(item?.total_sold ?? 0),
            0
        );

        const grandTotalSales = Number(data?.grand_total_sales ?? 0);

        const avgSalesPerItem =
            totalCount > 0 ? grandTotalSales / totalCount : 0;

        const topItemShare =
            grandTotalSales > 0
                ? (Number(topRevenueItem?.total_sales ?? 0) / grandTotalSales) * 100
                : 0;

        const getItemName = (item) =>
            getLocalizedField(item, "item_name", lang, "-");

        return [
            {
                key: "ranked-items",
                icon: "📦",
                label: "Ranked items",
                value: formatNumber(totalCount ?? 0),
            },
            {
                key: "gross-sales",
                icon: "💰",
                label: "Gross sales",
                value: formatMoney(grandTotalSales),
            },
            // {
            //     key: "units-sold",
            //     icon: "🛒",
            //     label: "Units sold",
            //     value: formatNumber(totalUnitsSold),
            // },
            // {
            //     key: "avg-sales-per-item",
            //     icon: "📊",
            //     label: "Avg. sales / item",
            //     value: `${formatNumber(avgSalesPerItem)} EGP`,
            // },
            {
                key: "best-seller",
                icon: "🏆",
                label: "Best seller",
                value: getItemName(bestSeller),
                sub: `Qty sold: ${formatNumber(bestSeller?.total_sold ?? 0)}`,
            },
            // {
            //     key: "top-revenue-item",
            //     icon: "📈",
            //     label: "Top revenue item",
            //     value: getItemName(topRevenueItem),
            //     sub: `${formatNumber(topRevenueItem?.total_sales ?? 0)} EGP`,
            // },
            // {
            //     key: "highest-price",
            //     icon: "💎",
            //     label: "Highest price",
            //     value: `${formatNumber(highestPriceItem?.unit_price ?? 0)} EGP`,
            //     sub: getItemName(highestPriceItem),
            // },
            // {
            //     key: "top-item-share",
            //     icon: "🎯",
            //     label: "Top item share",
            //     value: `${topItemShare.toFixed(1)}%`,
            //     sub: getItemName(topRevenueItem),
            // },
        ];
    }, [allItems, data, totalCount, formatNumber, formatMoney, lang]);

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
    }, [draftFilters, appliedFilters, hasApplied, allItems.length, error]);

    const handleApply = (filtersToApply = draftFilters) => {
        const next = normalizeFilters(filtersToApply)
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
    const top10BySold = useMemo(() => {
        return [...chartItemsForSales]
            .sort((a, b) => Number(b?.total_sold ?? 0) - Number(a?.total_sold ?? 0))
            .slice(0, 10);
    }, [chartItemsForSales]);
    console.log("chartItemsForSales", chartItemsForSales);

    const hasData = hasApplied && !isLoading && !error && (allItems.length > 0 || isFetching);
    const shouldShowIntro = !hasApplied;

    return (
        <>
            <FilterRepots
                exportConfig={{
                    ...exportConfig,
                    fileName: "best-selling-items",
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
                            data={{ items: top10BySold }}
                            title="Quantity Sold"
                            metric="total_sold"
                            height={320}
                            footer="* Top 10 items by quantity sold"
                        />
                        <ReportDonutCard
                            data={{ items: chartItems }}
                            title="Sales distribution (Top 5 + Others)"
                            metric="total_sales"
                            height={320}
                            valueType="number"
                            footer="* Top 5 items by sales value"
                        />
                    </div>
                </>
            )}

            <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>
                {shouldShowIntro ? (
                    <ApplyMessage message="Apply filters to load the best-selling items report." />
                ) : (
                    <div className="w-full">
                        <StatusHandler
                            refetch={refetch}
                            isLoading={isLoading}
                            error={error}
                            isEmpty={!isLoading && !error && allItems.length === 0}
                            loadingMessage="Loading best-selling items report"
                            errorMessage="Failed to load best-selling items report"
                        >
                            <Card>
                                <TableCard
                                    columns={columns}
                                    visibleColumns={visibleColumns}
                                    currentItems={allItems}
                                    isFetching={isFetching}
                                    headerActions={
                                        <TablePageSizeSelect
                                            value={pageSize}
                                            totalCount={data?.total_results ?? 0}
                                            onChange={(val) => {
                                                setPageSize(val);
                                                setCurrentPage(0);
                                            }}
                                        />
                                    }
                                />
                                {hasData && !isFetching && (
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

export default BestSellingItems;