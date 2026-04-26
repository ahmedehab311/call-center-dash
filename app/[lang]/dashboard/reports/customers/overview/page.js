"use client";

import { useMemo, useState } from "react";
import FilterRepots from "../../components/reportsFiltersCard";
import ReportKpiRow, { formatNumber } from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportVerticalBarChartCard from "../../components/reportVerticalBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import ReportGenericScatterBubbleCard from "../../components/reportGenericScatterBubbleCard";
import StatusHandler from "@/lib/StatusHandler";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import { normalizeFilters, areFiltersEqual } from "../../components/utils/filterUtils";
import ApplyMessage from "../../components/applyMessage";

function CustomerOverviewReport() {
    const DEFAULT_FETCH_LIMIT = 10;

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
    const endpoint = "/customer-reports/overview";

    const { data, isLoading, error, refetch } = useReportQuery({
        endpoint,
        filters: appliedFilters ?? {},
        enabled: hasApplied,
        limit: DEFAULT_FETCH_LIMIT,
        refetchKey,
    });

    const topCustomers = data?.top_customers?.customers ?? [];
    const newCustomers = data?.new_customers?.customers ?? [];
    const recencyCustomers = data?.recency?.customers ?? [];

    const topData = data?.top_customers ?? {};
    const newData = data?.new_customers ?? {};
    const recency = data?.recency ?? {};

    const money = (n) => {
        const x = Number(n ?? 0);
        return `${x.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })} EGP`;
    };

    const getCustomerName = (row) =>
        row?.customer_name || row?.phone || `Customer #${row?.user_id ?? "-"}`;

    const totalRevenue = Number(topData?.grand_total_purchase ?? 0);
    const newCustomersRevenue = useMemo(() => {
        return newCustomers.reduce(
            (sum, c) => sum + Number(c?.total_purchase ?? 0),
            0
        );
    }, [newCustomers]);

    const avgDaysSinceLastOrder = useMemo(() => {
        if (!recencyCustomers.length) return 0;
        const total = recencyCustomers.reduce(
            (sum, c) => sum + Number(c?.days_since_last_order ?? 0),
            0
        );
        return total / recencyCustomers.length;
    }, [recencyCustomers]);

    const topRevenueCustomer = useMemo(() => {
        return [...topCustomers].sort(
            (a, b) => Number(b?.total_purchase ?? 0) - Number(a?.total_purchase ?? 0)
        )[0];
    }, [topCustomers]);

    const topOrdersCustomer = useMemo(() => {
        return [...topCustomers].sort(
            (a, b) => Number(b?.order_count ?? 0) - Number(a?.order_count ?? 0)
        )[0];
    }, [topCustomers]);

    const atRiskHighValueCustomer = useMemo(() => {
        return [...recencyCustomers]
            .filter((c) => c?.customer_segment === "at_risk")
            .sort((a, b) => Number(b?.total_purchase ?? 0) - Number(a?.total_purchase ?? 0))[0];
    }, [recencyCustomers]);

    const top5RevenueCustomers = useMemo(() => {
        const topFive = [...topCustomers]
            .sort((a, b) => Number(b?.total_purchase ?? 0) - Number(a?.total_purchase ?? 0))
            .slice(0, 5);

        const rest = [...topCustomers]
            .sort((a, b) => Number(b?.total_purchase ?? 0) - Number(a?.total_purchase ?? 0))
            .slice(5);

        if (!rest.length) return topFive;

        const others = rest.reduce(
            (sum, c) => sum + Number(c?.total_purchase ?? 0),
            0
        );

        return [
            ...topFive,
            {
                user_id: "others",
                customer_name: "Others",
                total_purchase: others,
            },
        ];
    }, [topCustomers]);

    const top5FirstPurchase = useMemo(() => {
        const sorted = [...newCustomers].sort(
            (a, b) =>
                Number(b?.first_purchase_value ?? 0) -
                Number(a?.first_purchase_value ?? 0)
        );

        const topFive = sorted.slice(0, 5);
        const rest = sorted.slice(5);

        if (!rest.length) return topFive;

        const others = rest.reduce(
            (sum, c) => sum + Number(c?.first_purchase_value ?? 0),
            0
        );

        return [
            ...topFive,
            {
                user_id: "others",
                customer_name: "Others",
                first_purchase_value: others,
            },
        ];
    }, [newCustomers]);

    const sortedByRevenue = useMemo(() => {
        return [...topCustomers].sort(
            (a, b) => Number(b?.total_purchase ?? 0) - Number(a?.total_purchase ?? 0)
        );
    }, [topCustomers]);

    const sortedByOrders = useMemo(() => {
        return [...topCustomers].sort(
            (a, b) => Number(b?.order_count ?? 0) - Number(a?.order_count ?? 0)
        );
    }, [topCustomers]);

    const sortedByRecency = useMemo(() => {
        return [...recencyCustomers].sort(
            (a, b) =>
                Number(b?.days_since_last_order ?? 0) -
                Number(a?.days_since_last_order ?? 0)
        );
    }, [recencyCustomers]);

    const segmentData = useMemo(() => {
        return [
            { name: "Active", value: Number(recency?.active_customers ?? 0) },
            { name: "At Risk", value: Number(recency?.at_risk_customers ?? 0) },
            { name: "Lost", value: Number(recency?.lost_customers ?? 0) },
        ];
    }, [recency]);

    const customerValueBuckets = useMemo(() => {
        const buckets = [
            { name: "0 - 500", count: 0 },
            { name: "500 - 2K", count: 0 },
            { name: "2K - 5K", count: 0 },
            { name: "5K+", count: 0 },
        ];

        topCustomers.forEach((customer) => {
            const value = Number(customer?.total_purchase ?? 0);

            if (value < 500) buckets[0].count += 1;
            else if (value < 2000) buckets[1].count += 1;
            else if (value < 5000) buckets[2].count += 1;
            else buckets[3].count += 1;
        });

        return buckets;
    }, [topCustomers]);

    const rfmScatterItems = useMemo(() => {
        return recencyCustomers.map((customer) => ({
            ...customer,
            recency_value: Number(customer?.days_since_last_order ?? 0),
            frequency_value: Number(customer?.order_count ?? 0),
            monetary_value: Number(customer?.total_purchase ?? 0),
        }));
    }, [recencyCustomers]);

    const tiles = useMemo(() => {
        return [
            {
                key: "total-customers",
                icon: "👥",
                label: "Total customers",
                value: formatNumber(recency?.total_customers ?? 0),
            },
            {
                key: "active",
                icon: "🟢",
                label: "Active customers",
                value: formatNumber(recency?.active_customers ?? 0),
            },
            {
                key: "at-risk",
                icon: "🟠",
                label: "At risk customers",
                value: formatNumber(recency?.at_risk_customers ?? 0),
            },
            {
                key: "lost",
                icon: "🔴",
                label: "Lost customers",
                value: formatNumber(recency?.lost_customers ?? 0),
            },
            {
                key: "total-revenue",
                icon: "💰",
                label: "Total revenue",
                value: money(totalRevenue),
            },
            {
                key: "new-customers",
                icon: "🆕",
                label: "New customers",
                value: formatNumber(newData?.total_new_customers ?? 0),
            },
            {
                key: "first-purchase",
                icon: "🛒",
                label: "First purchase revenue",
                value: money(newData?.total_first_purchase_value ?? 0),
            },
            {
                key: "avg-recency",
                icon: "⏳",
                label: "Avg days since last order",
                value: avgDaysSinceLastOrder.toFixed(1),
            },
            {
                key: "top-revenue-customer",
                icon: "🏆",
                label: "Top revenue customer",
                value: getCustomerName(topRevenueCustomer),
                sub: topRevenueCustomer ? money(topRevenueCustomer?.total_purchase ?? 0) : undefined,
            },
            {
                key: "top-orders-customer",
                icon: "📦",
                label: "Top orders customer",
                value: getCustomerName(topOrdersCustomer),
                sub: topOrdersCustomer
                    ? `${formatNumber(topOrdersCustomer?.order_count ?? 0)} orders`
                    : undefined,
            },
            {
                key: "high-value-at-risk",
                icon: "⚠️",
                label: "High-value at risk",
                value: getCustomerName(atRiskHighValueCustomer),
                sub: atRiskHighValueCustomer
                    ? money(atRiskHighValueCustomer?.total_purchase ?? 0)
                    : undefined,
            },
        ];
    }, [
        recency,
        newData,
        totalRevenue,
        avgDaysSinceLastOrder,
        topRevenueCustomer,
        topOrdersCustomer,
        atRiskHighValueCustomer,
    ]);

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
        (topCustomers.length > 0 || newCustomers.length > 0 || recencyCustomers.length > 0);

    const shouldShowIntro = !hasApplied;

    return (
        <>
            <FilterRepots
                filters={draftFilters}
                setFilters={setDraftFilters}
                onApply={handleApply}
                onReset={handleReset}
                applyDisabled={!isDirty}
                enabledFilters={["date", "restaurant", "area", "branch"]}
            />

            {hasData && <ReportKpiRow tiles={tiles} />}

            <div className="min-h-[260px] flex items-center justify-center">
                {shouldShowIntro ? (
                    <ApplyMessage message="Apply filters to load the customers overview report." />
                ) : (
                    <div className="w-full">
                        <StatusHandler
                            refetch={refetch}
                            isLoading={isLoading}
                            error={error}
                            isEmpty={!hasData}
                            loadingMessage="Loading customers overview report"
                            errorMessage="Failed to load customers overview report"
                        >
                            <div className="space-y-4">
                                {hasData && (
                                    <>
                                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                                            <ReportDonutCard
                                                data={{ items: segmentData }}
                                                title="Customer segments"
                                                metric="value"
                                                getLabel={(r) => r.name}
                                                height={320}
                                            />

                                            <ReportHorizontalBarChartCard
                                                data={{ items: sortedByRevenue.slice(0, 10) }}
                                                title="Top customers by revenue"
                                                metric="total_purchase"
                                                getLabel={getCustomerName}
                                                valueLabel="Revenue"
                                                height={320}
                                                footer="* Showing top customers"
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                                            <ReportVerticalBarChartCard
                                                data={{ items: sortedByOrders.slice(0, 10) }}
                                                title="Top customers by orders"
                                                metric="order_count"
                                                getLabel={getCustomerName}
                                                valueLabel="Orders"
                                                height={320}
                                            />

                                            <ReportDonutCard
                                                data={{ items: top5FirstPurchase }}
                                                title="First purchase distribution"
                                                metric="first_purchase_value"
                                                getLabel={getCustomerName}
                                                height={320}
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                                            <ReportHorizontalBarChartCard
                                                data={{ items: sortedByRecency.slice(0, 10) }}
                                                title="Days since last order"
                                                metric="days_since_last_order"
                                                getLabel={getCustomerName}
                                                valueLabel="Days"
                                                height={320}
                                                footer="* Higher values indicate less recent orders"
                                            />

                                            <ReportVerticalBarChartCard
                                                data={{ items: customerValueBuckets }}
                                                title="Customer value distribution"
                                                metric="count"
                                                getLabel={(item) => item?.name}
                                                valueLabel="Customers"
                                                height={320}
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 gap-4">
                                            <ReportGenericScatterBubbleCard
                                                data={{ items: rfmScatterItems }}
                                                title="RFM matrix"
                                                xMetric="recency_value"
                                                yMetric="frequency_value"
                                                zMetric="monetary_value"
                                                getLabel={getCustomerName}
                                                xLabel="Days Since Last Order"
                                                yLabel="Orders Count"
                                                zLabel="Total Purchase"
                                                xFormatter={(value) =>
                                                    Number(value ?? 0).toLocaleString("en-US")
                                                }
                                                yFormatter={(value) =>
                                                    Number(value ?? 0).toLocaleString("en-US")
                                                }
                                                zFormatter={(value) =>
                                                    `${Number(value ?? 0).toLocaleString("en-US", {
                                                        maximumFractionDigits: 2,
                                                    })} EGP`
                                                }
                                                height={380}
                                                footer="* Larger bubbles indicate higher customer value"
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

export default CustomerOverviewReport;