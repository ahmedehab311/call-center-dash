"use client";

import { useEffect, useMemo, useState } from "react";
import FilterRepots from "../../components/reportsFiltersCard";
import ReportKpiRow from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import TableCard from "@/app/[lang]/components/BaseTable/table"
import PaginationAllItems from "@/app/[lang]/components/Pagination"
import StatusHandler from "@/lib/StatusHandler";
import { useServerPagination } from "../../hooks/useServerPagination";
import { TablePageSizeSelect } from "../../components/tablePageSizeSelect";
import { normalizeFilters, areFiltersEqual } from "../../components/utils/filterUtils";
import { formatNumber } from "../../components/reportStatsCard";
import ApplyMessage from "../../components/applyMessage";
import { Card } from "@/components/ui/card";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import ReportVerticalBarChartCard from "../../components/reportVerticalBarChartCard";

function NewCustomersReport() {
    const [draftFilters, setDraftFilters] = useState({
        dateFrom: "",
        dateTo: "",
        restaurantId: "",
        areaId: "",
        branchId: "",
    });
    const [pageSize, setPageSize] = useState(10);

    const [appliedFilters, setAppliedFilters] = useState(null);
    const [refetchKey, setRefetchKey] = useState(0);

    const hasApplied = appliedFilters !== null;

    const endpoint = "/customer-reports/new-customers";

    const {
        data,
        items: allItems,
        pageCount,
        totalCount,
        currentPage,
        setCurrentPage,
        isLoading,
        isFetching,
        error,
        refetch,
    } = useServerPagination({
        endpoint,
        appliedFilters: appliedFilters ?? {},
        hasApplied,
        refetchKey,
        pageSize,
        itemsKey: "customers",
    });

    const customers = allItems ?? [];
    const { data: purchaseData } = useReportQuery({
        endpoint: "/customer-reports/new-customers/by-purchase",
        filters: appliedFilters ?? {},
        enabled: hasApplied,
        extraParams: {
            page: 1,
            page_size: 10,
        },
        refetchKey,
    });

    const displayedItems = useMemo(() => {
        return (customers || []).map((r, idx) => ({
            ...r,
            rank: (currentPage * pageSize) + idx + 1,
        }));
    }, [customers, currentPage, pageSize]);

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


    const purchaseCustomers = purchaseData?.customers ?? [];

    // const allItems = data?.customers ?? [];

    // const tiles = useMemo(() => {
    //     return [
    //         {
    //             key: "new-customers",
    //             icon: "👤",
    //             label: "New customers",
    //             value: formatNumber(totalCustomers),
    //         },
    //         {
    //             key: "first-purchase",
    //             icon: "💰",
    //             label: "First purchase revenue",
    //             value: money(firstPurchaseTotal),
    //         },
    //         {
    //             key: "total-revenue",
    //             icon: "🧾",
    //             label: "Total revenue from new customers",
    //             value: money(totalRevenue),
    //         },
    //         {
    //             key: "avg-first",
    //             icon: "📊",
    //             label: "Avg first purchase",
    //             value: money(avgFirstPurchase),
    //         },
    //         {
    //             key: "avg-customer",
    //             icon: "📈",
    //             label: "Avg revenue / new customer",
    //             value: money(avgCustomerRevenue),
    //         },
    //         {
    //             key: "top-new-customer",
    //             icon: "🏆",
    //             label: "Top new customer",
    //             value: getCustomerName(topCustomer),
    //             sub: topCustomer ? money(topCustomer?.total_purchase ?? 0) : undefined,
    //         },
    //     ];
    // }, [customers]);
    const tiles = useMemo(() => [
        {
            key: "new-customers",
            icon: "👤",
            label: "New customers",
            value: formatNumber(purchaseData?.total_new_customers ?? 0),
        },
        {
            key: "first-purchase",
            icon: "💰",
            label: "First purchase revenue",
            value: money(purchaseData?.total_first_purchase_value ?? 0),
        },
        {
            key: "top-new-customer",
            icon: "🏆",
            label: "Top new customer",
            value: getCustomerName(purchaseCustomers[0]),
            sub: purchaseCustomers[0] ? money(purchaseCustomers[0]?.total_purchase ?? 0) : undefined,
        },
    ], [purchaseData]);


    const top5Customers = useMemo(() => {
        const topFive = [...purchaseCustomers].slice(0, 5);
        const rest = [...purchaseCustomers].slice(5);
        if (!rest.length) return topFive;
        const others = rest.reduce((sum, c) => sum + Number(c?.first_purchase_value ?? 0), 0);
        return [...topFive, { user_id: "others", customer_name: "Others", first_purchase_value: others }];
    }, [purchaseCustomers]);

    const sortedByFirstOrder = useMemo(() => {
        return [...purchaseCustomers]
            .sort((a, b) => new Date(b?.first_order_date) - new Date(a?.first_order_date))
            .slice(0, 10);
    }, [purchaseCustomers]);

    // const top5Customers = useMemo(() => {

    //     const topFive = [...sortedByRevenue].slice(0, 5);
    //     const rest = [...sortedByRevenue].slice(5);

    //     if (!rest.length) return topFive;

    //     const others = rest.reduce(
    //         (sum, c) => sum + Number(c?.first_purchase_value ?? 0),
    //         0
    //     );

    //     return [
    //         ...topFive,
    //         {
    //             user_id: "others",
    //             customer_name: "Others",
    //             first_purchase_value: others,
    //         },
    //     ];

    // }, [sortedByRevenue]);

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

    const handleApply = (filtersToApply = draftFilters) => {
        const next = normalizeFilters(filtersToApply);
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
                        <ReportVerticalBarChartCard
                            data={{ items: sortedByFirstOrder }}
                            title="New customers by join date"
                            metric="total_purchase"
                            subMetric="first_order_date"
                            subMetricLabel="Join Date"
                            subMetricFormatter={(val) => new Date(val).toLocaleDateString()}
                            getLabel={getCustomerName}
                            valueLabel="Total Purchase"
                            footer="* Sorted by most recent first order"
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
                                    currentItems={displayedItems}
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
                                        currentItems={customers}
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

export default NewCustomersReport;