"use client";

import { useMemo, useState, useEffect } from "react";
import TableCard from "@/app/[lang]/components/BaseTable/table";
import PaginationAllItems from "@/app/[lang]/components/Pagination";
import StatusHandler from "@/lib/StatusHandler";
import FilterRepots from "../../components/reportsFiltersCard";
import { areFiltersEqual, normalizeFilters } from "../../components/utils/filterUtils";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import ReportKpiRow, { formatNumber } from "../../components/reportStatsCard";
// import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import ApplyMessage from "../../components/applyMessage";
import { ReportOrderTypeSplitCard } from "../../components/reportOrderTypeSplitCard";


// export default function OverViewOrders() {
//     const DEFAULT_FETCH_LIMIT = 100;

//     const [draftFilters, setDraftFilters] = useState({
//         dateFrom: "",
//         dateTo: "",
//         restaurantId: "",
//         areaId: "",
//         branchId: "",
//         limit: String(DEFAULT_FETCH_LIMIT),
//     });

//     const [appliedFilters, setAppliedFilters] = useState(null);
//     const [currentPage, setCurrentPage] = useState(0);

//     const hasApplied = appliedFilters !== null;
//     const pageSize = 10;
//     const endpoint = "/order-sales/overview";

//     const { data, isLoading, error, refetch } = useReportQuery({
//         endpoint,
//         filters: appliedFilters ?? {},
//         enabled: hasApplied,
//         limit: Number(appliedFilters?.limit) || DEFAULT_FETCH_LIMIT,
//     });

//     const summary = data?.summary ?? {};
//     const hourlyAnalysis = data?.hourly_analysis ?? {};
//     const orderTypeAnalysis = data?.order_type_analysis ?? {};

//     const hourlyItems = hourlyAnalysis?.hourly_data ?? [];
//     const orderTypes = orderTypeAnalysis?.order_types ?? [];

//     const totalCount = hourlyItems.length;
//     const pageCount = Math.max(1, Math.ceil(totalCount / pageSize));

//     useEffect(() => {
//         if (currentPage > pageCount - 1) setCurrentPage(0);
//     }, [pageCount, currentPage]);

//     const pagedItems = useMemo(() => {
//         const start = currentPage * pageSize;
//         return hourlyItems.slice(start, start + pageSize);
//     }, [hourlyItems, currentPage, pageSize]);

//     const money = (n) => {
//         const x = Number(n ?? 0);
//         return `${x.toLocaleString("en-US", {
//             minimumFractionDigits: 2,
//             maximumFractionDigits: 2,
//         })} ${summary?.currency || "EGP"}`;
//     };

//     const pct = (n) => `${Number(n ?? 0).toFixed(2)}%`;

//     const formatHour = (hour) => {
//         const h = Number(hour ?? 0);
//         return `${String(h).padStart(2, "0")}:00`;
//     };

//     const ORDER_TYPE_LABELS = {
//         "1": "Delivery",
//         "2": "Pickup",
//         "3": "Dine In",
//         "4": "Takeaway",
//         "5": "Drive Thru",
//     };

//     const getTypeLabel = (row) => {
//         const rawTypeName = String(row?.type_name ?? "").trim();
//         const deliveryType = String(row?.delivery_type ?? "").trim();

//         if (rawTypeName && rawTypeName.toLowerCase() !== "unknown") {
//             return rawTypeName;
//         }

//         return ORDER_TYPE_LABELS[deliveryType] || "Unknown";
//     };

//     const peakHourItem = useMemo(() => {
//         if (!hourlyItems.length) return null;
//         return [...hourlyItems].sort(
//             (a, b) => Number(b?.orders_count ?? 0) - Number(a?.orders_count ?? 0)
//         )[0];
//     }, [hourlyItems]);

//     const lowestHourItem = useMemo(() => {
//         if (!hourlyItems.length) return null;
//         return [...hourlyItems].sort(
//             (a, b) => Number(a?.orders_count ?? 0) - Number(b?.orders_count ?? 0)
//         )[0];
//     }, [hourlyItems]);

//     const topOrderType = useMemo(() => {
//         if (!orderTypes.length) return null;
//         return [...orderTypes].sort(
//             (a, b) => Number(b?.orders_count ?? 0) - Number(a?.orders_count ?? 0)
//         )[0];
//     }, [orderTypes]);

//     const deliveryType = useMemo(() => {
//         return orderTypes.find((item) => String(item?.delivery_type ?? "") === "1") ?? null;
//     }, [orderTypes]);

//     const pickupType = useMemo(() => {
//         return orderTypes.find((item) => String(item?.delivery_type ?? "") === "2") ?? null;
//     }, [orderTypes]);

//     const tiles = useMemo(() => {
//         return [
//             {
//                 key: "total-orders",
//                 icon: "🧾",
//                 label: "Total orders",
//                 value: formatNumber(summary?.total_orders ?? 0),
//             },
//             {
//                 key: "total-sales",
//                 icon: "💰",
//                 label: "Total sales",
//                 value: money(summary?.total_sales ?? 0),
//             },
//             {
//                 key: "average-check",
//                 icon: "📊",
//                 label: "Average check",
//                 value: money(summary?.average_check ?? 0),
//             },
//             {
//                 key: "peak-hour",
//                 icon: "🔥",
//                 label: "Peak hour",
//                 value: peakHourItem ? formatHour(peakHourItem.hour) : "-",
//                 sub: peakHourItem
//                     ? `${formatNumber(peakHourItem.orders_count ?? 0)} orders`
//                     : undefined,
//             },
//             {
//                 key: "lowest-hour",
//                 icon: "🌙",
//                 label: "Lowest hour",
//                 value: lowestHourItem ? formatHour(lowestHourItem.hour) : "-",
//                 sub: lowestHourItem
//                     ? `${formatNumber(lowestHourItem.orders_count ?? 0)} orders`
//                     : undefined,
//             },
//             {
//                 key: "popular-type",
//                 icon: "🚚",
//                 label: "Most popular type",
//                 value: topOrderType ? getTypeLabel(topOrderType) : "-",
//                 sub: topOrderType
//                     ? `${formatNumber(topOrderType.orders_count ?? 0)} orders`
//                     : undefined,
//             },
//             {
//                 key: "delivery-share",
//                 icon: "📦",
//                 label: "Delivery share",
//                 value: deliveryType ? pct(deliveryType.percentage_of_total) : "0.00%",
//                 sub: deliveryType ? money(deliveryType.total_sales) : undefined,
//             },
//             {
//                 key: "pickup-share",
//                 icon: "🛍️",
//                 label: "Pickup share",
//                 value: pickupType ? pct(pickupType.percentage_of_total) : "0.00%",
//                 sub: pickupType ? money(pickupType.total_sales) : undefined,
//             },
//         ];
//     }, [summary, peakHourItem, lowestHourItem, topOrderType, deliveryType, pickupType]);

//     const hourlyChartItems = useMemo(() => {
//         return [...hourlyItems].map((item) => ({
//             ...item,
//             hour_label: formatHour(item.hour),
//         }));
//     }, [hourlyItems]);

//     const columns = useMemo(() => {
//         return [
//             {
//                 key: "hour",
//                 label: "Hour",
//                 center: true,
//                 render: (row) => formatHour(row.hour),
//                 exportValue: (row) => formatHour(row.hour),
//             },
//             {
//                 key: "orders_count",
//                 label: "Orders Count",
//                 center: true,
//                 render: (row) => Number(row.orders_count ?? 0).toLocaleString("en-US"),
//                 exportValue: (row) => Number(row.orders_count ?? 0),
//             },
//             {
//                 key: "total_sales",
//                 label: "Total Sales",
//                 center: true,
//                 render: (row) => money(row.total_sales),
//                 exportValue: (row) => Number(row.total_sales ?? 0),
//             },
//             {
//                 key: "percentage_of_total",
//                 label: "% of Total",
//                 center: true,
//                 render: (row) => pct(row.percentage_of_total),
//                 exportValue: (row) => Number(row.percentage_of_total ?? 0),
//             },
//             {
//                 key: "average_check_per_hour",
//                 label: "Avg. Check / Hour",
//                 center: true,
//                 render: (row) => {
//                     const orders = Number(row.orders_count ?? 0);
//                     const sales = Number(row.total_sales ?? 0);
//                     const avg = orders > 0 ? sales / orders : 0;
//                     return money(avg);
//                 },
//                 exportValue: (row) => {
//                     const orders = Number(row.orders_count ?? 0);
//                     const sales = Number(row.total_sales ?? 0);
//                     return orders > 0 ? sales / orders : 0;
//                 },
//             },
//         ];
//     }, [summary]);

//     const visibleColumns = useMemo(
//         () => ({
//             hour: true,
//             orders_count: true,
//             total_sales: true,
//             percentage_of_total: true,
//             average_check_per_hour: true,
//         }),
//         []
//     );

//     const exportRows = useMemo(() => {
//         return hourlyItems.map((row) => ({
//             ...row,
//             average_check_per_hour:
//                 Number(row.orders_count ?? 0) > 0
//                     ? Number(row.total_sales ?? 0) / Number(row.orders_count ?? 0)
//                     : 0,
//         }));
//     }, [hourlyItems]);

//     const exportConfig = useMemo(() => {
//         return buildExportFromColumns({
//             columns,
//             visibleColumns,
//             rows: exportRows,
//             ctx: { data },
//         });
//     }, [columns, visibleColumns, exportRows, data]);

//     const isDirty = useMemo(() => {
//         if (appliedFilters === null) return true;
//         return !areFiltersEqual(draftFilters, appliedFilters);
//     }, [draftFilters, appliedFilters]);

//     const handleApply = () => {
//         const next = normalizeFilters(draftFilters);
//         setAppliedFilters(next);
//         setCurrentPage(0);
//     };

//     const handleReset = () => {
//         const empty = {
//             dateFrom: "",
//             dateTo: "",
//             restaurantId: "",
//             areaId: "",
//             branchId: "",
//             limit: String(DEFAULT_FETCH_LIMIT),
//         };
//         setDraftFilters(empty);
//         setAppliedFilters(null);
//         setCurrentPage(0);
//     };

//     const hasData = hasApplied && !isLoading && !error && hourlyItems.length > 0;
//     const shouldShowIntro = !hasApplied;

//     return (
//         <>
//             <FilterRepots
//                 exportConfig={{
//                     ...exportConfig,
//                     fileName: "overview-orders",
//                 }}
//                 filters={draftFilters}
//                 setFilters={setDraftFilters}
//                 currentItems={hourlyItems}
//                 onApply={handleApply}
//                 onReset={handleReset}
//                 applyDisabled={!isDirty}
//                 applyLabel={appliedFilters === null ? "Load" : "Apply"}
//                 enabledFilters={["date", "restaurant", "area", "branch"]}
//             />

//             {hasData && (
//                 <>
//                     <ReportKpiRow tiles={tiles} />

//                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
//                         <ReportHorizontalBarChartCard
//                             data={{ items: hourlyChartItems }}
//                             title="Orders by hour"
//                             metric="orders_count"
//                             getLabel={(row) => row.hour_label}
//                             valueLabel="Orders Count"
//                             footer={
//                                 peakHourItem
//                                     ? `* Peak hour: ${formatHour(peakHourItem.hour)}`
//                                     : undefined
//                             }
//                             height={320}
//                         />

//                         <ReportDonutCard
//                             data={{ items: orderTypes }}
//                             title="Sales distribution by order type"
//                             metric="total_sales"
//                             getLabel={getTypeLabel}
//                             footer="* Metric: Total Sales"
//                             height={320}
//                         />
//                     </div>
//                 </>
//             )}

//             <div className="min-h-[260px] flex items-center justify-center">
//                 {shouldShowIntro ? (
//                     <ApplyMessage />
//                 ) : (
//                     <div className="w-full">
//                         <StatusHandler
//                             refetch={refetch}
//                             isLoading={isLoading}
//                             error={error}
//                             isEmpty={!isLoading && !error && hourlyItems.length === 0}
//                             loadingMessage="Loading orders overview report"
//                             errorMessage="Failed to load orders overview report"
//                         >
//                             <TableCard
//                                 columns={columns}
//                                 visibleColumns={visibleColumns}
//                                 currentItems={pagedItems}
//                             />
//                         </StatusHandler>
//                     </div>
//                 )}
//             </div>

//             {hasData && (
//                 <PaginationAllItems
//                     currentItems={pagedItems}
//                     currentPage={currentPage}
//                     setCurrentPage={setCurrentPage}
//                     pageCount={pageCount}
//                     isLoading={isLoading}
//                 />
//             )}
//         </>
//     );
// }
export default function OverViewOrders() {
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
    const [refetchKey, setRefetchKey] = useState(0);

    const hasApplied = appliedFilters !== null;
    const endpoint = "/order-sales/overview";

    const { data, isLoading, error, refetch } = useReportQuery({
        endpoint,
        filters: appliedFilters ?? {},
        enabled: hasApplied,
        limit: Number(appliedFilters?.limit) || DEFAULT_FETCH_LIMIT,
        refetchKey,
    });

    const summary = data?.summary ?? {};
    const hourlyAnalysis = data?.hourly_analysis ?? {};
    const orderTypeAnalysis = data?.order_type_analysis ?? {};

    const hourlyItems = hourlyAnalysis?.hourly_data ?? [];
    const orderTypes = orderTypeAnalysis?.order_types ?? [];

    const money = (n) => {
        const x = Number(n ?? 0);
        return `${x.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })} ${summary?.currency || "EGP"}`;
    };

    const pct = (n) => `${Number(n ?? 0).toFixed(2)}%`;

    const formatHour = (hour) => {
        const h = Number(hour ?? 0);
        return `${String(h).padStart(2, "0")}:00`;
    };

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

    const peakHourItem = useMemo(() => {
        if (!hourlyItems.length) return null;
        return [...hourlyItems].sort(
            (a, b) => Number(b?.orders_count ?? 0) - Number(a?.orders_count ?? 0)
        )[0];
    }, [hourlyItems]);
    const lowestHourItem = useMemo(() => {
        if (!hourlyItems.length) return null;
        return [...hourlyItems].sort(
            (a, b) => Number(a?.orders_count ?? 0) - Number(b?.orders_count ?? 0)
        )[0];
    }, [hourlyItems]);

    const topOrderType = useMemo(() => {
        if (!orderTypes.length) return null;
        return [...orderTypes].sort(
            (a, b) => Number(b?.orders_count ?? 0) - Number(a?.orders_count ?? 0)
        )[0];
    }, [orderTypes]);

    const deliveryType = useMemo(() => {
        return orderTypes.find((item) => String(item?.delivery_type ?? "") === "1") ?? null;
    }, [orderTypes]);

    const pickupType = useMemo(() => {
        return orderTypes.find((item) => String(item?.delivery_type ?? "") === "2") ?? null;
    }, [orderTypes]);


    const tiles = useMemo(() => {
        return [
            {
                key: "total-orders",
                icon: "🧾",
                label: "Total orders",
                value: formatNumber(summary?.total_orders ?? 0),
            },
            {
                key: "total-sales",
                icon: "💰",
                label: "Total sales",
                value: money(summary?.total_sales ?? 0),
            },
            {
                key: "average-check",
                icon: "📊",
                label: "Average check",
                value: money(summary?.average_check ?? 0),
            },
            {
                key: "peak-hour",
                icon: "🔥",
                label: "Peak hour",
                value: peakHourItem ? formatHour(peakHourItem.hour) : "-",
                sub: peakHourItem
                    ? `${formatNumber(peakHourItem.orders_count ?? 0)} orders`
                    : undefined,
            },
            {
                key: "lowest-hour",
                icon: "🌙",
                label: "Lowest hour",
                value: lowestHourItem ? formatHour(lowestHourItem.hour) : "-",
                sub: lowestHourItem
                    ? `${formatNumber(lowestHourItem.orders_count ?? 0)} orders`
                    : undefined,
            },
            {
                key: "popular-type",
                icon: "🚚",
                label: "Most popular type",
                value: topOrderType ? getTypeLabel(topOrderType) : "-",
                sub: topOrderType
                    ? `${formatNumber(topOrderType.orders_count ?? 0)} orders`
                    : undefined,
            },
            {
                key: "delivery-share",
                icon: "📦",
                label: "Delivery share",
                value: deliveryType ? pct(deliveryType.percentage_of_total) : "0.00%",
                sub: deliveryType ? money(deliveryType.total_sales) : undefined,
            },
            {
                key: "pickup-share",
                icon: "🛍️",
                label: "Pickup share",
                value: pickupType ? pct(pickupType.percentage_of_total) : "0.00%",
                sub: pickupType ? money(pickupType.total_sales) : undefined,
            },
        ];
    }, [summary, peakHourItem, lowestHourItem, topOrderType, deliveryType, pickupType]);
    const exportConfig = useMemo(() => {
        return {
            fileName: "orders-overview",
            sheets: [
                {
                    sheetName: "Hourly Breakdown",
                    ...buildExportFromColumns({
                        columns: [
                            {
                                key: "hour",
                                label: "Hour",
                                exportValue: (row) => formatHour(row.hour),
                            },
                            {
                                key: "orders_count",
                                label: "Orders Count",
                                exportValue: (row) => Number(row.orders_count ?? 0),
                            },
                            {
                                key: "total_sales",
                                label: "Total Sales",
                                exportValue: (row) => Number(row.total_sales ?? 0),
                            },
                            {
                                key: "percentage_of_total",
                                label: "% of Total",
                                exportValue: (row) => Number(row.percentage_of_total ?? 0),
                            },
                        ],
                        visibleColumns: {
                            hour: true,
                            orders_count: true,
                            total_sales: true,
                            percentage_of_total: true,
                        },
                        rows: hourlyItems,
                        ctx: { data },
                    }),
                },
                {
                    sheetName: "Order Types",
                    ...buildExportFromColumns({
                        columns: [
                            {
                                key: "type_name",
                                label: "Order Type",
                                exportValue: (row) => getTypeLabel(row),
                            },
                            {
                                key: "orders_count",
                                label: "Orders Count",
                                exportValue: (row) => Number(row.orders_count ?? 0),
                            },
                            {
                                key: "total_sales",
                                label: "Total Sales",
                                exportValue: (row) => Number(row.total_sales ?? 0),
                            },
                            {
                                key: "percentage_of_total",
                                label: "% of Total",
                                exportValue: (row) => Number(row.percentage_of_total ?? 0),
                            },
                            {
                                key: "average_check",
                                label: "Average Check",
                                exportValue: (row) => Number(row.average_check ?? 0),
                            },
                        ],
                        visibleColumns: {
                            type_name: true,
                            orders_count: true,
                            total_sales: true,
                            percentage_of_total: true,
                            average_check: true,
                        },
                        rows: orderTypes,
                        ctx: { data },
                    }),
                },
            ],
        };
    }, [hourlyItems, orderTypes, data]);

    const isDirty = useMemo(() => {
        if (appliedFilters === null) return true;
        return !areFiltersEqual(draftFilters, appliedFilters);
    }, [draftFilters, appliedFilters]);

    const handleApply = () => {
        const next = normalizeFilters(draftFilters);
        setAppliedFilters(next);
        setRefetchKey((k) => k + 1);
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
    };

    const hasData =
        hasApplied &&
        !isLoading &&
        !error &&
        (
            hourlyItems.length > 0 ||
            orderTypes.length > 0 ||
            Number(summary?.total_orders ?? 0) > 0
        );

    return (
        <>
            <FilterRepots
                // exportConfig={exportConfig}
                filters={draftFilters}
                setFilters={setDraftFilters}
                onApply={handleApply}
                onReset={handleReset}
                applyDisabled={!isDirty}
                enabledFilters={["date", "restaurant", "area", "branch"]}
            />

            <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>
                {!hasApplied ? (
                    <ApplyMessage message="Apply filters to load the orders overview report." />
                ) : (
                    <div className="w-full">
                        <StatusHandler
                            refetch={refetch}
                            isLoading={isLoading}
                            error={error}
                            isEmpty={!isLoading && !error && !hasData}
                            loadingMessage="Loading overview"
                            errorMessage="Failed to load overview"
                        >
                            {hasData && (
                            <>
                            <ReportKpiRow tiles={tiles} />

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
                                <ReportHorizontalBarChartCard
                                    data={{
                                        items: hourlyItems.map((item) => ({
                                            ...item,
                                            hour_label: formatHour(item.hour),
                                        }))
                                    }}
                                    title="Orders by hour"
                                    metric="orders_count"
                                    getLabel={(row) => row.hour_label}
                                    valueLabel="Orders Count"
                                    footer={
                                        peakHourItem
                                            ? `* Peak hour: ${formatHour(peakHourItem.hour)}`
                                            : undefined
                                    }
                                    height={320}
                                />

                                <ReportOrderTypeSplitCard
                                    title="Order types overview"
                                    items={orderTypes}
                                    getLabel={getTypeLabel}
                                    money={money}
                                    pct={pct}
                                    height={320}
                                />
                            </div>
                        </>
                    )}
                </StatusHandler>
                    </div>
                )}
            </div>
        </>
    );
}