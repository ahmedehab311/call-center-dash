"use client";
import { useMemo, useState, useCallback } from "react";
import TableCard from "@/app/[lang]/components/BaseTable/table"
import PaginationAllItems from "@/app/[lang]/components/Pagination"
import StatusHandler from "@/lib/StatusHandler"
import FilterRepots from "../../components/reportsFiltersCard";
import ReportsExport from "../../components/reportsExport";
import { areFiltersEqual, normalizeFilters } from "../../components/filterUtils";
import ReportStatsCard from "../../components/reportStatsCard";
import ReportBarChartCard from "../../components/reportBarChartCard";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import { fetchItemSalesRankingMock } from "./items.mock";
import ServerPagination from "../../components/serverPagination";

function BestSellingItems() {

    const [draftFilters, setDraftFilters] = useState({
        dateFrom: "",
        dateTo: "",
        restaurantId: "",
        areaId: "",
        branchId: "",
    });

    const [appliedFilters, setAppliedFilters] = useState(null);
    const [currentPage, setCurrentPage] = useState(0);

    const hasApplied = appliedFilters !== null;
    const limit = 10;

    const queryFn = useCallback(async () => {
        console.log("QUERY RUN =>", { appliedFilters, currentPage, limit });

        const res = await fetchItemSalesRankingMock({
            filters: appliedFilters ?? {},
            page: currentPage,
            limit,
        });

        console.log("QUERY RES =>", res);
        return res;
    }, [appliedFilters, currentPage]);

    const { data, isLoading, error } = useReportQuery({
        enabled: hasApplied,
        queryFn,
        deps: [hasApplied, appliedFilters, currentPage, limit],
    });

    const items = data?.items ?? [];
    const totalCount = Number(data?.total_count ?? 0);
    const pageCount = Math.max(1, Math.ceil(totalCount / limit));
    // console.log('currentItems', currentItems);
    const columns = useMemo(
        () => [
            {
                key: "item_name",
                label: "Item name",
                render: (row) => row.item_name_ar || row.item_name_en || "-",
            },
            {
                key: "count_ordered",
                label: "Count ordered",
                center: true,
                render: (row) => row.total_sold ?? 0,
            },
            {
                key: "total_sales",
                label: "Total sales",
                center: true,
                render: (row) => row.total_sales ?? 0,
            },
            {
                key: "item_rank",
                label: "Item rank",
                center: true,
                render: (row) => row.rank ?? "-",
            },
        ],
        []
    );
    const visibleColumns = useMemo(
        () => ({
            item_name: true,
            count_ordered: true,
            total_sales: true,
            item_rank: true,
        }),
        []
    );
    const isDirty = useMemo(() => {
        if (appliedFilters === null) return true; // أول مرة: Load
        return !areFiltersEqual(draftFilters, appliedFilters);
    }, [draftFilters, appliedFilters]);

    const handleApply = () => {
        const next = normalizeFilters(draftFilters);
        console.log("APPLY =>", next);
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
        };
        setDraftFilters(empty);
        setAppliedFilters(null);
        setCurrentPage(0);
    };

    return (
        <>
            {/* <FilterRepots filters={filters} setFilters={setFilters} currentItems={items} /> */}
            <FilterRepots
                filters={draftFilters}
                setFilters={setDraftFilters}
                currentItems={items}
                onApply={handleApply}
                onReset={handleReset}
                applyDisabled={!isDirty}
                applyLabel={appliedFilters === null ? "Load" : "Apply"}
            />
            {hasApplied && (
                <>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
                        <ReportStatsCard data={data} title="Items sales — quick stats" />
                        <ReportBarChartCard data={data} title="Sales by item" />
                    </div>
                    <StatusHandler
                    // refetch
                    // isLoading={isLoading}
                    // error={error}
                    // isEmpty={!isLoading && !error && items.length === 0}
                    // emptyMessage="No data found"
                    // loadingMessage="Loading report..."
                    // errorMessage="Failed to load report"
                    >

                        <TableCard columns={columns} visibleColumns={visibleColumns} currentItems={items} />

                    </StatusHandler>
                    {/* <PaginationAllItems
                        currentItems={items}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        pageCount={pageCount}
                    // isLoading={isLoadingComplaintsData}
                    /> */}
                    <ServerPagination
                        totalCount={totalCount}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        pageCount={pageCount}
                        isLoading={isLoading}
                    />
                </>
            )}

        </>
    )
}

export default BestSellingItems