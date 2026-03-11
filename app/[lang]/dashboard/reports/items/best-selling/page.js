"use client";
import { useMemo, useState, useEffect } from "react";
import TableCard from "@/app/[lang]/components/BaseTable/table"
import PaginationAllItems from "@/app/[lang]/components/Pagination"
import StatusHandler from "@/lib/StatusHandler"
import FilterRepots from "../../components/reportsFiltersCard";
import { areFiltersEqual, normalizeFilters } from "../../components/filterUtils";
import ReportBarChartCard from "../../components/reportBarChartCard";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import ReportKpiRow from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import { buildExportFromColumns } from "../../components/tableExportUtils";
function BestSellingItems() {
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
    const fetchLimit = DEFAULT_FETCH_LIMIT;

    const endpoint = "/item-sales/ranking";

    const appliedLimit = Number(appliedFilters?.limit) || fetchLimit;

    const { data, isLoading, error, refetch } = useReportQuery({
        endpoint,
        filters: appliedFilters ?? {}, // ✅ مهم
        enabled: hasApplied,
        limit: appliedLimit,
    });

    const allItems = data?.items ?? [];
    const totalCount = Number(data?.total_count ?? allItems.length);
    const pageCount = Math.max(1, Math.ceil(totalCount / pageSize));

    const pagedItems = useMemo(() => {
        const start = currentPage * pageSize;
        return allItems.slice(start, start + pageSize);
    }, [allItems, currentPage, pageSize]);

    useEffect(() => {
        if (currentPage > pageCount - 1) setCurrentPage(0);
    }, [pageCount, currentPage]);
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
                label: "Rank",
                center: true,
                render: (row) => {
                    const r = row.rank ?? "-";
                    return (
                        <span className="inline-flex items-center rounded-full border px-2 py-1 text-xs font-semibold">
                            #{r}
                        </span>
                    );
                },
            },
            {
                key: "item_name_ar",
                label: "Item (AR)",
                render: (row) => row.item_name_ar || "-",
            },
            {
                key: "item_name_en",
                label: "Item (EN)",
                render: (row) => row.item_name_en || "-",
            },
            {
                key: "unit_price",
                label: "Unit Price",
                center: true,
                render: (row) => money(row.unit_price),
            },
            {
                key: "qty_sold",
                label: "Qty Sold",
                center: true,
                render: (row) => Number(row.total_sold ?? 0).toLocaleString("en-US"),
            },
            {
                key: "total_sales",
                label: "Total Sales",
                center: true,
                render: (row) => money(row.total_sales),
            },
            {
                key: "pct_of_total",
                label: "% of Total",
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
    const top10BySold = useMemo(() => {
        return [...allItems]
            .sort((a, b) => Number(b?.total_sold ?? 0) - Number(a?.total_sold ?? 0))
            .slice(0, 10);
    }, [allItems]);

    const hasData = hasApplied && !isLoading && !error && allItems.length > 0;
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
                applyLabel={appliedFilters === null ? "Load" : "Apply"}
            />


            {hasData && (
                <>
                    <ReportKpiRow data={data} pageSize={pageSize} />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
                        <ReportHorizontalBarChartCard
                            data={{ items: top10BySold }}
                            title="Quantity Sold"
                            metric="total_sold"
                            height={320}
                        />
                        <ReportDonutCard
                            data={{ items: allItems }}
                            title="Sales distribution (Top 5 + Others)"
                            metric="total_sales"
                            height={320}
                        />
                    </div>
                </>
            )}

            <div className="min-h-[260px] flex items-center justify-center">
                {shouldShowIntro ? (
                    <div className="w-1/2 text-center">
                        Apply filters to load the report.
                    </div>
                ) : (
                    <div className="w-full">
                        <StatusHandler
                            refetch={refetch}
                            isLoading={isLoading}
                            error={error}
                            isEmpty={!isLoading && !error && allItems.length === 0}
                            loadingMessage="Loading report"
                            errorMessage="Failed to load report"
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

export default BestSellingItems;