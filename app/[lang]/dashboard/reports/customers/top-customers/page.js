"use client";

import { useEffect, useMemo, useState } from "react";
import { useSortedColumn } from "../../hooks/useSortedColumn";
import { colLabel } from "../../components/utils/reportColumns";
import FilterRepots from "../../components/reportsFiltersCard";
import ReportKpiRow from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import TableCard from "@/app/[lang]/components/BaseTable/table"
import PaginationAllItems from "@/app/[lang]/components/Pagination"
import StatusHandler from "@/lib/StatusHandler"
import { useServerPagination } from "../../hooks/useServerPagination";
import { TablePageSizeSelect } from "../../components/tablePageSizeSelect";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import { normalizeFilters, areFiltersEqual } from "../../components/utils/filterUtils";
import { formatNumber } from "../../components/reportStatsCard";
import ApplyMessage from "../../components/applyMessage";
import { Card } from "@/components/ui/card";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";

import { useAppSettings } from "@/provider/appSettingsProvider";
import { getDefaultReportFilters } from "../../components/utils/reportFilters";

function TopCustomersReport() {
    const {formatNumber,
        formatMoney,
        formatPercent, businessDayStartTime } = useAppSettings();
    const [draftFilters, setDraftFilters] = useState(() =>
  getDefaultReportFilters(undefined, businessDayStartTime)
);
    const [pageSize, setPageSize] = useState(10);

    const [appliedFilters, setAppliedFilters] = useState(null);
    const [refetchKey, setRefetchKey] = useState(0);

    const hasApplied = appliedFilters !== null;

    const endpoint = "/customer-reports/top-customers";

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

    const sortedBy = useSortedColumn(data);
    const {data: chartData } = useReportQuery({
        endpoint: "/customer-reports/top-customers",
        filters: appliedFilters ?? {},
        enabled: hasApplied,
        extraParams: {
            page: 1,
            page_size: 10,
        },
        refetchKey,
    });

    const chartCustomers = chartData?.customers ?? [];

    const customers = allItems ?? [];
    const totalCustomers = Number(chartData?.total_customers);
    const grandTotalPurchase = Number(chartData?.grand_total_purchase);

    const displayedItems = useMemo(() => {
        return (customers || []).map((r, idx) => ({
            ...r,
            rank: (currentPage * pageSize) + idx + 1,
        }));
    }, [customers, currentPage, pageSize]);



    const getCustomerName = (row) =>
        row?.customer_name || row?.phone || `Customer #${row?.user_id ?? "-"}`;

    const sortedByPurchase = useMemo(() => {
        return [...customers].sort(
            (a, b) => Number(b?.total_purchase ?? 0) - Number(a?.total_purchase ?? 0)
        );
    }, [customers]);


    const totalOrders = useMemo(() => {
        return customers.reduce(
            (sum, c) => sum + Number(c?.order_count ?? 0),
            0
        );
    }, [customers]);
    const topCustomer = chartCustomers[0];
    const highestOrdersCustomer = chartCustomers[0];

    const topCustomerShare =
        grandTotalPurchase > 0
            ? (Number(chartCustomers[0]?.total_purchase ?? 0) / grandTotalPurchase) * 100
            : 0;

    const tiles = useMemo(() => {
        return [
            {
                key: "ranked-customers",
                icon: "👥",
                label: "Ranked customers",
                value: formatNumber(totalCustomers),
            },
            {
                key: "grand-total",
                icon: "💰",
                label: "Grand total purchase",
                value: formatMoney(grandTotalPurchase),
            },
            // {
            //     key: "total-orders",
            //     icon: "🧾",
            //     label: "Total orders",
            //     value: formatNumber(totalOrders),
            // },
            {
                key: "top-customer",
                icon: "🏆",
                label: "Top customer",
                value: getCustomerName(topCustomer),
                sub: topCustomer
                    ? formatMoney(topCustomer?.total_purchase ?? 0)
                    : undefined,
            },
            {
                key: "highest-orders",
                icon: "📦",
                label: "Highest orders",
                value: getCustomerName(highestOrdersCustomer),
                sub: highestOrdersCustomer
                    ? `${formatNumber(highestOrdersCustomer?.order_count ?? 0)} orders`
                    : undefined,
            },
            {
                key: "top-customer-share",
                icon: "🎯",
                label: "Top Customer Contribution",
                value: formatPercent(topCustomerShare),
                sub: getCustomerName(topCustomer),
            },
        ];
    }, [customers, formatNumber, formatMoney, formatPercent]);

    const top5Customers = useMemo(() => {
        const topFive = [...sortedByPurchase].slice(0, 5);
        const rest = [...sortedByPurchase].slice(5);

        if (!rest.length) return topFive;

        const othersPurchase = rest.reduce(
            (sum, item) => sum + Number(item?.total_purchase ?? 0),
            0
        );

        return [
            ...topFive,
            {
                user_id: "others",
                customer_name: "Others",
                total_purchase: othersPurchase,
            },
        ];
    }, [sortedByPurchase]);

    const columns = useMemo(() => [
        {
            key: "rank",
            label: colLabel("Rank", "rank", sortedBy),
            center: true,
            render: (row) => (
                <span className="inline-flex items-center rounded-full border px-2 py-1 text-xs font-semibold">
                    #{row?.rank ?? "-"}
                </span>
            ),
            exportValue: (row) => row.rank ?? "",
        },
        {
            key: "customer_name",
            label: colLabel("Customer", "customer_name", sortedBy),
            render: (row) => getCustomerName(row),
        },
        {
            key: "phone",
            label: colLabel("Phone", "phone", sortedBy),
            center: true,
            render: (row) => row?.phone || "-",
        },
        {
            key: "order_count",
            label: colLabel("Orders", "order_count", sortedBy),
            center: true,
            render: (row) =>
                Number(row?.order_count ?? 0).toLocaleString("en-US"),
        },
        {
            key: "total_purchase",
            label: colLabel("Total Purchase", "total_purchase", sortedBy),
            center: true,
            render: (row) => formatMoney(row?.total_purchase),
        },
        {
            key: "pct_of_total",
            label: "% of Total",
            center: true,
            render: (row) => {
                const purchase = Number(row?.total_purchase ?? 0);
                const share =
                    grandTotalPurchase > 0
                        ? (purchase / grandTotalPurchase) * 100
                        : 0;
                return formatPercent(share);
            },
        },
    ], [customers, sortedBy]);

    const visibleColumns = useMemo(() => ({
        rank: true,
        customer_name: true,
        phone: true,
        order_count: true,
        total_purchase: true,
        pct_of_total: true,
    }), []);

    const exportConfig = useMemo(() => {
        return buildExportFromColumns({
            columns,
            visibleColumns,
            rows: customers,
            ctx: { data },
        });
    }, [columns, visibleColumns, customers]);

    const isDirty = useMemo(() => {
        if (appliedFilters === null) return true;
        return !areFiltersEqual(draftFilters, appliedFilters);
    }, [draftFilters, appliedFilters]);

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

    const hasData = hasApplied && !isLoading && !error && (customers.length > 0 || isFetching);
    const shouldShowIntro = !hasApplied;

    return (
        <>
            <FilterRepots
                exportConfig={{
                    ...exportConfig,
                    fileName: "top-customers",
                }}
                filters={draftFilters}
                setFilters={setDraftFilters}
                currentItems={customers}
                onApply={handleApply}
                onReset={handleReset}
                applyDisabled={!isDirty}
                resetDisabled={!hasApplied}
                applyLabel={appliedFilters === null ? "Load" : "Apply"}
            
                onRefresh={handleRefresh}/>

            {hasData && (
                <>
                    <ReportKpiRow tiles={tiles} />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
                        <ReportHorizontalBarChartCard
                            data={{ items: chartCustomers }}
                            title="Top customers by purchase"
                            metric="total_purchase"
                            getLabel={getCustomerName}
                            valueLabel="Total Purchase"
                            height={320}
                            valueType="money"
                        />

                        <ReportDonutCard
                            data={{ items: chartCustomers }}
                            title="Purchase distribution (Top 5 + Others)"
                            metric="total_purchase"
                            getLabel={getCustomerName}
                            height={320}
                            valueType="money"
                        />
                    </div>
                </>
            )}

            <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>
                {shouldShowIntro ? (
                    <ApplyMessage message="Apply filters to load the top customers report." />
                ) : (
                    <div className="w-full">
                        <StatusHandler
                            refetch={refetch}
                            isLoading={isLoading}
                            error={error}
                            isEmpty={!isLoading && !error && customers.length === 0}
                            loadingMessage="Loading top customers report"
                            errorMessage="Failed to load top customers report"
                        >
                            <Card>
                                <TableCard
                                    columns={columns}
                                    visibleColumns={visibleColumns}
                                    currentItems={displayedItems}
                                    isFetching={isFetching}
                                    totalCount={data?.total_results ?? 0}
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
                                {hasData && (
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

export default TopCustomersReport;