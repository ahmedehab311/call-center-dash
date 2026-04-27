"use client";
import { useMemo, useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";
import TableCard from "@/app/[lang]/components/BaseTable/table"
import PaginationAllItems from "@/app/[lang]/components/Pagination"
import StatusHandler from "@/lib/StatusHandler"
import FilterRepots from "../../components/reportsFiltersCard";
import { areFiltersEqual, normalizeFilters } from "../../components/utils/filterUtils";
import ReportBarChartCard from "../../components/reportBarChartCard";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import { useSortedColumn } from "../../hooks/useSortedColumn";
import { colLabel } from "../../components/utils/reportColumns";
import ReportKpiRow, { formatNumber } from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import ApplyMessage from "../../components/applyMessage";
import { Card } from "@/components/ui/card";
import { useServerPagination } from "../../hooks/useServerPagination";
import { TablePageSizeSelect } from "../../components/tablePageSizeSelect";
    function BestSellingItems() {
        const DEFAULT_FETCH_LIMIT = 10;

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
        const [pageSize, setPageSize] = useState(10);
        const hasApplied = appliedFilters !== null;
        const endpoint = "/item-sales/ranking"
        const { data, items, pageCount, currentPage, setCurrentPage, isLoading, isFetching, error, refetch } = useServerPagination({
            endpoint: endpoint,
            appliedFilters,
            hasApplied,
            refetchKey,
            pageSize,
            itemsKey: "items",
        });
        const allItems = items;
        const sortedBy = useSortedColumn(data);
        const { data: chartData, isFetching: isChartFetching } = useReportQuery({
            endpoint: "/item-sales/by-sales-value",
            filters: appliedFilters ?? {},
            enabled: hasApplied,
            extraParams: {
                page: 1,
                page_size: 5,
            },
            refetchKey,
        });
        const chartItems = chartData?.items ?? [];
        const totalCount = Number(data?.total_count ?? allItems.length);

        const money = (n) => {
            const x = Number(n ?? 0);
            return `${x.toLocaleString("en-US")} EGP`;
        };

        const pct = (n) => {
            const x = Number(n ?? 0);
            return `${(x * 100).toFixed(1)}%`;
        };

        const columns = useMemo(
            () => [
                {
                    key: "item_rank",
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
                    key: "item_name_ar",
                    label: colLabel("Item (AR)", "item_name_ar", sortedBy),
                    render: (row) => row.item_name_ar || "-",
                },
                {
                    key: "item_name_en",
                    label: colLabel("Item (EN)", "item_name_en", sortedBy),
                    render: (row) => row.item_name_en || "-",
                },
                {
                    key: "unit_price",
                    label: colLabel("Unit Price", "unit_price", sortedBy),
                    center: true,
                    render: (row) => money(row.unit_price),
                },
                {
                    key: "qty_sold",
                    label: colLabel("Qty Sold", "qty_sold", sortedBy),
                    center: true,
                    render: (row) => Number(row.total_sold ?? 0).toLocaleString("en-US"),
                },
                {
                    key: "total_sales",
                    label: colLabel("Total Sales", "total_sales", sortedBy),
                    center: true,
                    render: (row) => money(row.total_sales),
                },
                {
                    key: "pct_of_total",
                    label: colLabel("% of Total", "pct_of_total", sortedBy),
                    center: true,
                    render: (row) => {
                        const grand = Number(data?.grand_total_sales ?? 0);
                        const sales = Number(row.total_sales ?? 0);
                        const p = grand > 0 ? sales / grand : 0;
                        return pct(p);
                    },
                },
            ],
            [data]
        );

        const visibleColumns = useMemo(
            () => ({
                item_rank: true,
                item_name_ar: true,
                item_name_en: true,
                unit_price: true,
                qty_sold: true,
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
                item?.item_name_en || item?.item_name_ar || "-";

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
                    value: `${formatNumber(grandTotalSales)} EGP`,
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
        }, [draftFilters, appliedFilters, hasApplied, allItems.length, error]);

        const handleApply = (filtersToApply = draftFilters) => {
            const next = normalizeFilters(filtersToApply)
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
        const top10BySold = useMemo(() => {
            return [...allItems]
                .sort((a, b) => Number(b?.total_sold ?? 0) - Number(a?.total_sold ?? 0))
                .slice(0, 10);
        }, [allItems]);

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
                />

                {hasData && (
                    <>
                        <ReportKpiRow tiles={tiles} />
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
                            <ReportHorizontalBarChartCard
                                data={{ items: top10BySold }}
                                title="Quantity Sold"
                                metric="total_sold"
                                height={320}
                            />
                            <ReportDonutCard
                                data={{ items: chartItems }}
                                title="Sales distribution (Top 5 + Others)"
                                metric="total_sales"
                                height={320}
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
                                    {hasData &&  !isFetching&&(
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