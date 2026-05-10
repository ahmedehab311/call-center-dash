"use client";
import { useMemo, useState, useEffect } from "react";
import TableCard from "@/app/[lang]/components/BaseTable/table";
import { useSortedColumn } from "../../hooks/useSortedColumn";
import { colLabel } from "../../components/utils/reportColumns";
import PaginationAllItems from "@/app/[lang]/components/Pagination";
import StatusHandler from "@/lib/StatusHandler";
import FilterRepots from "../../components/reportsFiltersCard";
import { areFiltersEqual, normalizeFilters } from "../../components/utils/filterUtils";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import ReportKpiRow, { formatNumber } from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import ApplyMessage from "../../components/applyMessage";
import { Card } from "@/components/ui/card";
import { useAppSettings } from "@/provider/appSettingsProvider";
import { getDefaultReportFilters } from "../../components/utils/reportFilters";
function OrderTypesReport() {
    const DEFAULT_FETCH_LIMIT = 10;

    const {formatNumber,
        formatMoney,
        formatPercent, businessDayStartTime } = useAppSettings();

    const [draftFilters, setDraftFilters] = useState(() =>
  getDefaultReportFilters(undefined, businessDayStartTime)
);

    const [appliedFilters, setAppliedFilters] = useState(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [refetchKey, setRefetchKey] = useState(0);

    const hasApplied = appliedFilters !== null;
    const pageSize = 10;
    const endpoint = "/order-sales/order-types";

    const {data, isLoading, error, refetch } = useReportQuery({
        endpoint,
        filters: appliedFilters ?? {},
        enabled: hasApplied,
        limit: Number(appliedFilters?.limit) || DEFAULT_FETCH_LIMIT,
        refetchKey,
    });

    const sortedBy = useSortedColumn(data);

    const allItems = data?.order_types ?? [];
    const totalCount = allItems.length;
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
        return `${x.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })} EGP`;
    };

    const pct = (n) => `${Number(n ?? 0).toFixed(2)}%`;

    const ORDER_TYPE_LABELS = {
        "1": "Delivery",
        "2": "Pickup",
        "3": "Dine In",
        "4": "Takeaway",
        "5": "Drive Thru",
    };

    const getTypeLabel = (row) => {
        const rawTypeName = String(row?.type_name ?? "").trim();
        const deliveryType = String(row?.delivery_type ?? "").trim();

        if (rawTypeName && rawTypeName.toLowerCase() !== "unknown") {
            return rawTypeName;
        }

        return ORDER_TYPE_LABELS[deliveryType] || "Unknown";
    };

    const columns = useMemo(() => {
        return [
            {
                key: "type_name",
                label: colLabel("Order Type", "type_name", sortedBy),
                center: true,
                render: (row) => getTypeLabel(row),
                exportValue: (row) => getTypeLabel(row),
            },
            {
                key: "orders_count",
                label: colLabel("Orders Count", "orders_count", sortedBy),
                center: true,
                render: (row) => formatNumber(row.orders_count ?? 0),
                exportValue: (row) => Number(row.orders_count ?? 0),
            },
            {
                key: "total_sales",
                label: colLabel("Total Sales", "total_sales", sortedBy),
                center: true,
                render: (row) => formatMoney(row.total_sales),
                exportValue: (row) => Number(row.total_sales ?? 0),
            },
            {
                key: "percentage_of_total",
                label: colLabel("% of Total", "percentage_of_total", sortedBy),
                center: true,
                render: (row) => formatPercent(row.percentage_of_total),
                exportValue: (row) => Number(row.percentage_of_total ?? 0),
            },
            {
                key: "average_check",
                label: colLabel("Average Check", "average_check", sortedBy),
                center: true,
                render: (row) => formatMoney(row.average_check),
                exportValue: (row) => Number(row.average_check ?? 0),
            },
        ];
    }, [sortedBy]);

    const visibleColumns = useMemo(
        () => ({
            type_name: true,
            orders_count: true,
            total_sales: true,
            percentage_of_total: true,
            average_check: true,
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
        if (hasApplied && allItems.length === 0 && !error) return true;
        return !areFiltersEqual(draftFilters, appliedFilters);
    }, [draftFilters, appliedFilters, hasApplied, allItems.length, error]);

    const handleApply = () => {
        const next = normalizeFilters(draftFilters);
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

    const sortedByOrders = useMemo(() => {
        return [...allItems].sort(
            (a, b) => Number(b?.orders_count ?? 0) - Number(a?.orders_count ?? 0)
        );
    }, [allItems]);

    const highestAverageCheckItem = useMemo(() => {
        if (!allItems.length) return null;

        return [...allItems].sort(
            (a, b) => Number(b?.average_check ?? 0) - Number(a?.average_check ?? 0)
        )[0];
    }, [allItems]);

    const tiles = useMemo(() => {
        return [
            {
                key: "total-orders",
                icon: "🧾",
                label: "Total orders",
                value: formatNumber(data?.total_orders ?? 0),
            },
            {
                key: "total-sales",
                icon: "💰",
                label: "Total sales",
                value: formatMoney(data?.total_sales ?? 0),
            },
            {
                key: "most-popular-type",
                icon: "⭐",
                label: "Most popular type",
                value:
                    allItems.length > 0
                        ? getTypeLabel(
                            allItems.find(
                                (item) =>
                                    String(item?.type_name ?? "").trim() ===
                                    String(data?.most_popular_type ?? "").trim() ||
                                    getTypeLabel(item) === String(data?.most_popular_type ?? "").trim()
                            ) || sortedByOrders[0]
                        )
                        : "-",
                sub: sortedByOrders[0]
                    ? `Orders: ${formatNumber(sortedByOrders[0]?.orders_count ?? 0)}`
                    : undefined,
            },
            {
                key: "highest-average-check",
                icon: "🧮",
                label: "Highest average check",
                value: highestAverageCheckItem ? formatMoney(highestAverageCheckItem.average_check) : "-",
                sub: highestAverageCheckItem
                    ? getTypeLabel(highestAverageCheckItem)
                    : undefined,
            },
        ];
    }, [data, allItems, sortedByOrders, highestAverageCheckItem, formatNumber, formatMoney]);

    const hasData = hasApplied && !isLoading && !error && allItems.length > 0;
    const showEmptyBeforeLoad = !hasApplied;

    return (
        <>
            <FilterRepots
                exportConfig={{
                    ...exportConfig,
                    fileName: "order-types-report",
                }}
                filters={draftFilters}
                setFilters={setDraftFilters}
                currentItems={allItems}
                onApply={handleApply}
                onReset={handleReset}
                applyDisabled={!isDirty}
                applyLabel={appliedFilters === null ? "Load" : "Apply"}
                enabledFilters={["date", "restaurant", "area", "branch"]}
                onRefresh={handleRefresh}/>

            {hasData && (
                <>
                    <ReportKpiRow tiles={tiles} />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
                        <ReportHorizontalBarChartCard
                            data={{ items: sortedByOrders }}
                            title="Order types by orders count"
                            metric="orders_count"
                            getLabel={getTypeLabel}
                            valueLabel="Orders Count"
                            footer="* Sorted by orders count"
                            height={320}
                        />

                        <ReportDonutCard
                            data={{ items: allItems }}
                            title="Sales distribution by order type"
                            metric="total_sales"
                            getLabel={getTypeLabel}
                            footer="* Metric: Total Sales"
                            height={320}
                        />
                    </div>
                </>
            )}

            <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>
                {showEmptyBeforeLoad ? (
                    <ApplyMessage message="Apply filters to load the order type analysis report." />
                ) : (
                    <div className="w-full">
                            <StatusHandler
                                refetch={refetch}
                                isLoading={isLoading}
                                error={error}
                                isEmpty={!isLoading && !error && allItems.length === 0}
                                loadingMessage="Loading order type analysis report"
                                errorMessage="Failed to load order type analysis report"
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

export default OrderTypesReport;