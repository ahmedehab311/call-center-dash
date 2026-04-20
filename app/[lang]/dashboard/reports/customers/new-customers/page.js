"use client";

import { useEffect, useMemo, useState } from "react";
import FilterRepots from "../../components/reportsFiltersCard";
import ReportKpiRow from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import TableCard from "@/app/[lang]/components/BaseTable/table"
import PaginationAllItems from "../../components/serverPagination";
import StatusHandler from "@/lib/StatusHandler";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import { normalizeFilters, areFiltersEqual } from "../../components/filterUtils";
import { formatNumber } from "../../components/reportStatsCard";
import ApplyMessage from "../../components/applyMessage";
import { Card } from "@/components/ui/card";
import { buildExportFromColumns } from "../../components/tableExportUtils";

function NewCustomersReport() {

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
    const endpoint = "/customer-reports/new-customers";

    const { data, isLoading, error, refetch } = useReportQuery({
        endpoint,
        filters: appliedFilters ?? {},
        enabled: hasApplied,
        limit: Number(appliedFilters?.limit) || DEFAULT_FETCH_LIMIT,
        refetchKey,
    });

    const customers = data?.customers ?? [];

    const totalCustomers = Number(data?.total_new_customers ?? customers.length);
    const firstPurchaseTotal = Number(data?.total_first_purchase_value ?? 0);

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
        return `${x.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })} EGP`;
    };

    const getCustomerName = (row) =>
        row?.customer_name || row?.phone || `Customer #${row?.user_id ?? "-"}`;

    const totalRevenue = useMemo(() => {
        return customers.reduce((sum, c) => sum + Number(c?.total_purchase ?? 0), 0);
    }, [customers]);

    const avgFirstPurchase =
        totalCustomers > 0 ? firstPurchaseTotal / totalCustomers : 0;

    const avgCustomerRevenue =
        totalCustomers > 0 ? totalRevenue / totalCustomers : 0;

    const sortedByRevenue = useMemo(() => {
        return [...customers].sort(
            (a, b) => Number(b?.total_purchase ?? 0) - Number(a?.total_purchase ?? 0)
        );
    }, [customers]);

    const topCustomer = sortedByRevenue[0];

    const allItems = data?.customers ?? [];
    
    const tiles = useMemo(() => {
        return [
            {
                key: "new-customers",
                icon: "👤",
                label: "New customers",
                value: formatNumber(totalCustomers),
            },
            {
                key: "first-purchase",
                icon: "💰",
                label: "First purchase revenue",
                value: money(firstPurchaseTotal),
            },
            {
                key: "total-revenue",
                icon: "🧾",
                label: "Total revenue from new customers",
                value: money(totalRevenue),
            },
            {
                key: "avg-first",
                icon: "📊",
                label: "Avg first purchase",
                value: money(avgFirstPurchase),
            },
            {
                key: "avg-customer",
                icon: "📈",
                label: "Avg revenue / new customer",
                value: money(avgCustomerRevenue),
            },
            {
                key: "top-new-customer",
                icon: "🏆",
                label: "Top new customer",
                value: getCustomerName(topCustomer),
                sub: topCustomer ? money(topCustomer?.total_purchase ?? 0) : undefined,
            },
        ];
    }, [customers]);

    const top5Customers = useMemo(() => {

        const topFive = [...sortedByRevenue].slice(0, 5);
        const rest = [...sortedByRevenue].slice(5);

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

    }, [sortedByRevenue]);

    const columns = [
        {
            key: "customer_name",
            label: "Customer",
            render: (row) => getCustomerName(row),
        },
        {
            key: "phone",
            label: "Phone",
            render: (row) => row?.phone || "-",
        },
        {
            key: "branch",
            label: "Branch",
            center: true,
            render: (row) => row?.branch_id ?? "-",
        },
        {
            key: "first_order_date",
            label: "First Order",
            center: true,
            render: (row) =>
                row?.first_order_date
                    ? new Date(row.first_order_date).toLocaleDateString()
                    : "-",
        },
        {
            key: "order_count",
            label: "Orders",
            center: true,
            render: (row) => formatNumber(row?.order_count ?? 0),
        },
        {
            key: "first_purchase_value",
            label: "First Purchase",
            center: true,
            render: (row) => money(row?.first_purchase_value),
        },
        {
            key: "total_purchase",
            label: "Total Purchase",
            center: true,
            render: (row) => money(row?.total_purchase),
        },
    ];

    const visibleColumns = {
        customer_name: true,
        phone: true,
        branch: true,
        first_order_date: true,
        order_count: true,
        first_purchase_value: true,
        total_purchase: true,
    };

    const isDirty = useMemo(() => {
        if (appliedFilters === null) return true;
        if (hasApplied && allItems.length === 0 && !error) return true;
        return !areFiltersEqual(draftFilters, appliedFilters);
    }, [draftFilters, appliedFilters, error, hasApplied, allItems.length]);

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
    const exportConfig = useMemo(() => {
        return buildExportFromColumns({
            columns,
            visibleColumns,
            rows: allItems,
            ctx: { data },
        });
    }, [columns, visibleColumns, allItems, data]);
    const hasData = hasApplied && !isLoading && !error && customers.length > 0;
    const shouldShowIntro = !hasApplied;

    return (
        <>
            <FilterRepots
                exportConfig={{
                    ...exportConfig,
                    fileName: "new-customers",
                }}
                filters={draftFilters}
                setFilters={setDraftFilters}
                onApply={handleApply}
                onReset={handleReset}
                applyDisabled={!isDirty}
                applyLabel={appliedFilters === null ? "Load" : "Apply"}
            />

            {hasData && (
                <>
                    <ReportKpiRow tiles={tiles} />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">

                        <ReportHorizontalBarChartCard
                            data={{ items: sortedByRevenue }}
                            title="New customers by revenue"
                            metric="total_purchase"
                            getLabel={getCustomerName}
                            height={320}
                        />

                        <ReportDonutCard
                            data={{ items: top5Customers }}
                            title="First purchase distribution"
                            metric="first_purchase_value"
                            getLabel={getCustomerName}
                            height={320}
                        />

                    </div>
                </>
            )}

            <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>

                {shouldShowIntro ? (
                    <ApplyMessage message="Apply filters to load the new customers report." />
                ) : (
                    <div className="w-full">

                            <StatusHandler
                                refetch={refetch}
                                isLoading={isLoading}
                                error={error}
                                isEmpty={!isLoading && !error && customers.length === 0}
                                loadingMessage="Loading new customers report"
                                errorMessage="Failed to load new customers report"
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

export default NewCustomersReport;