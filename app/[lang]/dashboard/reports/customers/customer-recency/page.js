"use client";

import { useEffect, useMemo, useState } from "react";
import FilterRepots from "../../components/reportsFiltersCard";
import ReportKpiRow, { formatNumber } from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import TableCard from "@/app/[lang]/components/BaseTable/table";
import PaginationAllItems from "@/app/[lang]/components/Pagination";
import StatusHandler from "@/lib/StatusHandler";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import { normalizeFilters, areFiltersEqual } from "../../components/filterUtils";
import ApplyMessage from "../../components/applyMessage";
import { Card } from "@/components/ui/card";

function CustomerRecencyReport() {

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
    const [refetchKey, setRefetchKey] = useState(0);

    const hasApplied = appliedFilters !== null;

    const pageSize = 10;
    const endpoint = "/customer-reports/recency";

    const { data, isLoading, error, refetch } = useReportQuery({
        endpoint,
        filters: appliedFilters ?? {},
        enabled: hasApplied,
        limit: Number(appliedFilters?.limit) || DEFAULT_FETCH_LIMIT,
        refetchKey,
    });

    const customers = data?.customers ?? [];

    const totalCustomers = Number(data?.total_customers ?? customers.length);
    const activeCustomers = Number(data?.active_customers ?? 0);
    const atRiskCustomers = Number(data?.at_risk_customers ?? 0);
    const lostCustomers = Number(data?.lost_customers ?? 0);

    const pageCount = Math.max(1, Math.ceil(totalCustomers / pageSize));

    const pagedItems = useMemo(() => {
        const start = currentPage * pageSize;
        return customers.slice(start, start + pageSize);
    }, [customers, currentPage]);

    useEffect(() => {
        if (currentPage > pageCount - 1) setCurrentPage(0);
    }, [pageCount]);

    const money = (n) => {
        const x = Number(n ?? 0);
        return `${x.toLocaleString("en-US")} EGP`;
    };

    const getCustomerName = (row) =>
        row?.customer_name || row?.phone || `Customer #${row?.user_id ?? "-"}`;

    const avgDaysSinceLastOrder = useMemo(() => {
        if (!customers.length) return 0;
        const sum = customers.reduce(
            (s, c) => s + Number(c?.days_since_last_order ?? 0),
            0
        );
        return sum / customers.length;
    }, [customers]);

    const mostValuableActiveCustomer = useMemo(() => {
        return [...customers]
            .filter((c) => c.customer_segment === "active")
            .sort((a, b) => Number(b.total_purchase ?? 0) - Number(a.total_purchase ?? 0))[0];
    }, [customers]);

    const tiles = useMemo(() => {
        return [
            {
                key: "total-customers",
                icon: "👥",
                label: "Total customers",
                value: formatNumber(totalCustomers),
            },
            {
                key: "active",
                icon: "🟢",
                label: "Active customers",
                value: formatNumber(activeCustomers),
            },
            {
                key: "at-risk",
                icon: "🟠",
                label: "At risk customers",
                value: formatNumber(atRiskCustomers),
            },
            {
                key: "lost",
                icon: "🔴",
                label: "Lost customers",
                value: formatNumber(lostCustomers),
            },
            {
                key: "avg-days",
                icon: "⏳",
                label: "Avg days since last order",
                value: avgDaysSinceLastOrder.toFixed(1),
            },
            {
                key: "top-active",
                icon: "🏆",
                label: "Top active customer",
                value: getCustomerName(mostValuableActiveCustomer),
                sub: mostValuableActiveCustomer
                    ? money(mostValuableActiveCustomer?.total_purchase)
                    : undefined,
            },
        ];
    }, [customers]);

    const segmentData = useMemo(() => {
        return [
            { name: "Active", value: activeCustomers },
            { name: "At Risk", value: atRiskCustomers },
            { name: "Lost", value: lostCustomers },
        ];
    }, [data]);

    const sortedByRecency = useMemo(() => {
        return [...customers].sort(
            (a, b) =>
                Number(b?.days_since_last_order ?? 0) -
                Number(a?.days_since_last_order ?? 0)
        );
    }, [customers]);

    const columns = [
        {
            key: "customer",
            label: "Customer",
            render: (row) => getCustomerName(row),
        },
        {
            key: "phone",
            label: "Phone",
            render: (row) => row?.phone || "-",
        },
        {
            key: "last_order_date",
            label: "Last Order",
            center: true,
            render: (row) =>
                row?.last_order_date
                    ? new Date(row.last_order_date).toLocaleDateString()
                    : "-",
        },
        {
            key: "days_since_last_order",
            label: "Days Since Last Order",
            center: true,
            render: (row) =>
                Number(row?.days_since_last_order ?? 0).toLocaleString("en-US"),
        },
        {
            key: "order_count",
            label: "Orders",
            center: true,
            render: (row) => formatNumber(row?.order_count ?? 0),
        },
        {
            key: "total_purchase",
            label: "Total Purchase",
            center: true,
            render: (row) => money(row?.total_purchase),
        },
        {
            key: "segment",
            label: "Segment",
            center: true,
            render: (row) => {
                const segment = row.customer_segment;

                const color =
                    segment === "active"
                        ? "bg-emerald-500"
                        : segment === "at_risk"
                        ? "bg-orange-500"
                        : "bg-red-500";

                return (
                    <span className={`text-white px-2 py-1 rounded text-xs ${color}`}>
                        {segment}
                    </span>
                );
            },
        },
    ];

    const visibleColumns = {
        customer: true,
        phone: true,
        last_order_date: true,
        days_since_last_order: true,
        order_count: true,
        total_purchase: true,
        segment: true,
    };

    const exportConfig = useMemo(() => {
        return buildExportFromColumns({
            columns,
            visibleColumns,
            rows: customers,
            ctx: { data },
        });
    }, [columns, visibleColumns, customers, data]);

    const isDirty = useMemo(() => {
        if (appliedFilters === null) return true;
        return !areFiltersEqual(draftFilters, appliedFilters);
    }, [draftFilters, appliedFilters]);

    const handleApply = () => {
        const next = normalizeFilters(draftFilters);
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

    const hasData = hasApplied && !isLoading && !error && customers.length > 0;
    const shouldShowIntro = !hasApplied;

    return (
        <>
            <FilterRepots
                exportConfig={{
                    ...exportConfig,
                    fileName: "customer-recency",
                }}
                filters={draftFilters}
                setFilters={setDraftFilters}
                onApply={handleApply}
                onReset={handleReset}
                applyDisabled={!isDirty}
            />

            {hasData && (
                <>
                    <ReportKpiRow tiles={tiles} />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
                        <ReportDonutCard
                            data={{ items: segmentData }}
                            title="Customer segments"
                            metric="value"
                            getLabel={(r) => r.name}
                            height={320}
                        />

                        <ReportHorizontalBarChartCard
                            data={{ items: sortedByRecency }}
                            title="Days since last order"
                            metric="days_since_last_order"
                            getLabel={getCustomerName}
                            height={320}
                        />
                    </div>
                </>
            )}

            <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>

                {shouldShowIntro ? (
                    <ApplyMessage message="Apply filters to load the customer recency report." />
                ) : (
                    <div className="w-full">

                            <StatusHandler
                                refetch={refetch}
                                isLoading={isLoading}
                                error={error}
                                isEmpty={!isLoading && !error && customers.length === 0}
                                loadingMessage="Loading customer recency report"
                                errorMessage="Failed to load customer recency report"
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

export default CustomerRecencyReport;