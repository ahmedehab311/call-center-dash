"use client";
import { useMemo, useState, useEffect } from "react";
import StatusHandler from "@/lib/StatusHandler";
import FilterRepots from "../../components/reportsFiltersCard";
import { areFiltersEqual, normalizeFilters } from "../../components/utils/filterUtils";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import ReportKpiRow from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import ApplyMessage from "../../components/applyMessage";
import { ReportOrderTypeSplitCard } from "../../components/reportOrderTypeSplitCard";
import { useAppSettings } from "@/provider/appSettingsProvider";
import OrdersByHourFullChartCard from "../../components/ordersByHourFullChartCard";
import { getDefaultReportFilters } from "../../components/utils/reportFilters";
export default function OverViewOrders() {
    const DEFAULT_FETCH_LIMIT = 10;

    const {
        formatNumber,
        formatMoney,
        formatPercent,settings,  businessDayStartTime } = useAppSettings();
    const [draftFilters, setDraftFilters] = useState(() =>
        getDefaultReportFilters(undefined, businessDayStartTime)
    );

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

    console.log("settings", settings)
    const formatHour = (hour) => {
        const h = Number(hour ?? 0);
        return `${String(h).padStart(2, "0")}:00`;
    };

    const ORDER_TYPE_LABELS = { "1": "Delivery", "2": "Pickup" };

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
                value: formatMoney(summary?.total_sales ?? 0),
            },
            {
                key: "average-check",
                icon: "📊",
                label: "Average check",
                value: formatMoney(summary?.average_check ?? 0),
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
            // {
            //     key: "delivery-share",
            //     icon: "📦",
            //     label: "Delivery share",
            //     value: deliveryType ? formatPercent(deliveryType.percentage_of_total) : "0.00%",
            //     sub: deliveryType ? formatMoney(deliveryType.total_sales) : undefined,
            // },
            // {
            //     key: "pickup-share",
            //     icon: "🛍️",
            //     label: "Pickup share",
            //     value: pickupType ? formatPercent(pickupType.percentage_of_total) : "0.00%",
            //     sub: pickupType ? formatMoney(pickupType.total_sales) : undefined,
            // },
        ];
    }, [summary, peakHourItem, lowestHourItem, topOrderType, deliveryType, pickupType, formatNumber, formatMoney, formatPercent]);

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

    const handleRefresh = (filtersToRefresh = draftFilters) => {
        const next = normalizeFilters(filtersToRefresh);

        setAppliedFilters(next);
        setRefetchKey((k) => k + 1);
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
                filters={draftFilters}
                setFilters={setDraftFilters}
                onApply={handleApply}
                onReset={handleReset}
                applyDisabled={!isDirty}
                enabledFilters={["date", "restaurant", "area", "branch"]}
                onRefresh={handleRefresh} />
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
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3 items-start">
                                        <div className="w-full">
                                            <ReportKpiRow tiles={tiles} fillHeight className="lg:h-[320px] mb-0" />
                                        </div>

                                        <div className="w-full">
                                            <ReportOrderTypeSplitCard
                                                title="Order types overview"
                                                items={orderTypes}
                                                getLabel={getTypeLabel}
                                                money={formatMoney}
                                                pct={formatPercent}
                                                height={320}
                                            />
                                        </div>
                                    </div>

                                    <div className="w-full">
                                        <OrdersByHourFullChartCard
                                            data={{
                                                items: hourlyItems.map((item) => ({
                                                    ...item,
                                                    display_hour: formatHour(item.hour),
                                                })),
                                                peakHour: peakHourItem?.hour,
                                                lowestHour: lowestHourItem?.hour,
                                            }}
                                            title="Orders by hour"
                                            height={360}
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