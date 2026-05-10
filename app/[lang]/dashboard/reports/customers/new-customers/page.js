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
import { useAppSettings } from "@/provider/appSettingsProvider";
import { getDefaultReportFilters } from "../../components/utils/reportFilters";

function NewCustomersReport() {
    const {formatNumber,
        formatMoney, businessDayStartTime } = useAppSettings();
    const [draftFilters, setDraftFilters] = useState(() =>
        getDefaultReportFilters(undefined, businessDayStartTime)
    );
    const [pageSize, setPageSize] = useState(10);

    const [appliedFilters, setAppliedFilters] = useState(null);
    const [refetchKey, setRefetchKey] = useState(0);

    const hasApplied = appliedFilters !== null;

    const endpoint = "/customer-reports/new-customers";

    const {data,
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
    const {data: purchaseData } = useReportQuery({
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



    const getCustomerName = (row) =>
        row?.customer_name || row?.phone || `Customer #${row?.user_id ?? "-"}`;

    const purchaseCustomers = purchaseData?.customers ?? [];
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
            value: formatMoney(purchaseData?.total_first_purchase_value ?? 0),
        },
        {
            key: "top-new-customer",
            icon: "🏆",
            label: "Top new customer",
            value: getCustomerName(purchaseCustomers[0]),
            sub: purchaseCustomers[0] ? formatMoney(purchaseCustomers[0]?.total_purchase ?? 0) : undefined,
        },
    ], [purchaseData, formatNumber, formatMoney]);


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
            render: (row) => formatMoney(row?.first_purchase_value),
        },
        {
            key: "total_purchase",
            label: "Total Purchase",
            center: true,
            render: (row) => formatMoney(row?.total_purchase),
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

                onRefresh={handleRefresh} />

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
                            valueType="money"

                        />
                        <ReportDonutCard
                            data={{ items: top5Customers }}
                            title="First purchase distribution"
                            metric="first_purchase_value"
                            footer="* Top 5 customers by first purchase"
                            getLabel={getCustomerName}
                            height={320}
                            valueType="money"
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