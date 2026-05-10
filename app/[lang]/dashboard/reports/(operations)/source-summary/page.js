"use client";
import { useMemo, useState, useEffect } from "react";
import TableCard from "@/app/[lang]/components/BaseTable/table";
import PaginationAllItems from "@/app/[lang]/components/Pagination";
import StatusHandler from "@/lib/StatusHandler";
import FilterRepots from "../../components/reportsFiltersCard";
import { areFiltersEqual, normalizeFilters } from "../../components/utils/filterUtils";
import ReportKpiRow from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import ApplyMessage from "../../components/applyMessage";
import { Card } from "@/components/ui/card";
import { useServerPagination } from "../../hooks/useServerPagination";
import { TablePageSizeSelect } from "../../components/tablePageSizeSelect";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import { useSortedColumn } from "../../hooks/useSortedColumn";
import { colLabel } from "../../components/utils/reportColumns";
import { useAppSettings } from "@/provider/appSettingsProvider";
import { getDefaultReportFilters } from "../../components/utils/reportFilters";

function SourceSummaryReport() {
  const {formatNumber,
    formatMoney,
    formatPercent, businessDayStartTime } = useAppSettings();

  const [draftFilters, setDraftFilters] = useState(() =>
  getDefaultReportFilters(undefined, businessDayStartTime)
);

  const [appliedFilters, setAppliedFilters] = useState(null);
  const [refetchKey, setRefetchKey] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const hasApplied = appliedFilters !== null;
  const endpoint = "/source-summary/summary";

  const {data, items, pageCount, currentPage, setCurrentPage, isLoading, isFetching, error, refetch } = useServerPagination({
    endpoint,
    appliedFilters,
    hasApplied,
    refetchKey,
    pageSize,
    itemsKey: "sources",
  });
  const {data: chartTotalOrdersData } = useReportQuery({
    endpoint: "/source-summary/by-total-orders",
    filters: appliedFilters ?? {},
    enabled: hasApplied,
    extraParams: {
      page: 1,
      page_size: 5,
    },
    refetchKey,
  });
  const chartTotalOrdersItems = chartTotalOrdersData?.sources ?? [];

  const {data: chartUniqueCustomersData } = useReportQuery({
    endpoint: "/source-summary/by-unique-customers",
    filters: appliedFilters ?? {},
    enabled: hasApplied,
    extraParams: {
      page: 1,
      page_size: 5,
    },
    refetchKey,
  });
  const {data: chartsData } = useReportQuery({
    endpoint,
    filters: appliedFilters ?? {},
    enabled: hasApplied,
    extraParams: {
      page: 1,
      page_size: 10,
    },
    refetchKey,
  });
  const chartUniqueCustomersItems = chartUniqueCustomersData?.sources ?? [];
  const chartsDataWithoutPageSize = chartsData?.sources ?? [];
  const allItems = items;
  const sortedBy = useSortedColumn(data);

  const totalCount = Number(data?.total_results ?? allItems.length);

  useEffect(() => {
    if (currentPage > pageCount - 1) setCurrentPage(0);
  }, [pageCount, currentPage]);

  const columns = useMemo(
    () => [
      {
        key: "rank",
        label: colLabel("Rank", "rank", sortedBy),
        center: true,
        render: (row) => {
          const r = row.rank ?? "-";
          return (
            <span className="inline-flex items-center rounded-full border px-2 py-1 text-xs font-semibold">
              #{r}
            </span>
          );
        },
        exportValue: (row) => row.rank ?? "",
      },
      {
        key: "source",
        label: colLabel("Source", "source", sortedBy),
        render: (row) => row.source || "-",
      },
      {
        key: "total_orders",
        label: colLabel("Total Orders", "total_orders", sortedBy),
        center: true,
        render: (row) => formatNumber(row.total_orders),
      },
      {
        key: "orders_percentage",
        label: colLabel("Orders %", "orders_percentage", sortedBy),
        center: true,
        render: (row) => formatPercent(row.orders_percentage),
      },
      {
        key: "total_sales",
        label: colLabel("Total Sales", "total_sales", sortedBy),
        center: true,
        render: (row) => formatMoney(row.total_sales),
      },
      {
        key: "sales_percentage",
        label: colLabel("Sales %", "sales_percentage", sortedBy),
        center: true,
        render: (row) => formatPercent(row.sales_percentage),
      },
      {
        key: "unique_customers",
        label: colLabel("Customers", "unique_customers", sortedBy),
        center: true,
        render: (row) => formatNumber(row.unique_customers),
      },
      {
        key: "customers_percentage",
        label: colLabel("Customers %", "customers_percentage", sortedBy),
        center: true,
        render: (row) => formatPercent(row.customers_percentage),
      },
      {
        key: "avg_order_value",
        label: colLabel("Avg Order Value", "avg_order_value", sortedBy),
        center: true,
        render: (row) => formatMoney(row.avg_order_value),
      },
    ],
    [sortedBy]
  );

  const visibleColumns = useMemo(
    () => ({
      rank: true,
      source: true,
      total_orders: true,
      orders_percentage: true,
      total_sales: true,
      sales_percentage: true,
      unique_customers: true,
      customers_percentage: true,
      avg_order_value: true,
    }),
    []
  );

  const tiles = useMemo(() => {
    const totalSources = Number(data?.total_sources ?? 0);
    const totalOrdersAll = Number(data?.total_orders_all ?? 0);
    const totalSalesAll = Number(data?.total_sales_all ?? 0);
    const totalCustomersAll = Number(data?.total_customers_all ?? 0);
    const avgOrderValueAll = Number(data?.avg_order_value_all ?? 0);

    const bestPerformer = data?.best_performer || "-";
    const worstPerformer = data?.worst_performer || "-";

    const topRanked = [...allItems]
      .sort((a, b) => Number(a?.rank ?? 9999) - Number(b?.rank ?? 9999))[0];

    const topSalesShare = Number(topRanked?.sales_percentage ?? 0);
    const topOrdersShare = Number(topRanked?.orders_percentage ?? 0);

    return [
      {
        key: "total-sources",
        icon: "🧩",
        label: "Total sources",
        value: formatNumber(totalSources),
      },
      {
        key: "total-orders",
        icon: "📦",
        label: "Total orders",
        value: formatNumber(totalOrdersAll),
      },
      {
        key: "total-sales",
        icon: "💰",
        label: "Total sales",
        value: formatMoney(totalSalesAll),
      },
      {
        key: "total-customers",
        icon: "👥",
        label: "Total customers",
        value: formatNumber(totalCustomersAll),
      },
      {
        key: "avg-order-value",
        icon: "🧾",
        label: "Avg order value",
        value: formatMoney(avgOrderValueAll),
      },
      {
        key: "best-performer",
        icon: "🏆",
        label: "Best performer",
        value: bestPerformer,
        sub: `${topSalesShare.toFixed(2)}% sales share`,
      },
      {
        key: "worst-performer",
        icon: "📉",
        label: "Worst performer",
        value: worstPerformer,
      },
      // {
      //   key: "top-orders-share",
      //   icon: "🚀",
      //   label: "Top orders share",
      //   value: `${topOrdersShare.toFixed(2)}%`,
      //   sub: topRanked?.source ? `${topRanked.source} leads orders` : undefined,
      // },
    ];
  }, [data, allItems]);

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

  const salesBySource = useMemo(() => {
    return [...chartsDataWithoutPageSize]
      .sort((a, b) => Number(b?.total_sales ?? 0) - Number(a?.total_sales ?? 0))
      .slice(0, 10);
  }, [chartsDataWithoutPageSize]);


  const customersBySource = useMemo(() => {
    return [...chartUniqueCustomersItems]
      .sort(
        (a, b) =>
          Number(b?.unique_customers ?? 0) - Number(a?.unique_customers ?? 0)
      )
      .slice(0, 10);
  }, [chartUniqueCustomersItems]);

  const avgOrderValueBySource = useMemo(() => {
    return [...chartsDataWithoutPageSize]
      .sort(
        (a, b) =>
          Number(b?.avg_order_value ?? 0) - Number(a?.avg_order_value ?? 0)
      )
      .slice(0, 10);
  }, [chartsDataWithoutPageSize]);

  const hasData = hasApplied && !isLoading && !error && (allItems.length > 0 || isFetching);
  const shouldShowIntro = !hasApplied;

  return (
    <>
      <FilterRepots
        exportConfig={{
          ...exportConfig,
          fileName: "source-summary-report",
        }}
        filters={draftFilters}
        setFilters={setDraftFilters}
        currentItems={allItems}
        onApply={handleApply}
        onReset={handleReset}
        applyDisabled={!isDirty}
        resetDisabled={!hasApplied}
        applyLabel={appliedFilters === null ? "Load" : "Apply"}
        enabledFilters={["date", "restaurant", "area", "branch"]}
      
                onRefresh={handleRefresh}/>

      {hasData && (
        <>
          <ReportKpiRow tiles={tiles} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
            <ReportHorizontalBarChartCard
              data={{ items: salesBySource }}
              title="Sales by Source"
              metric="total_sales"
              labelKey="source"
              footer="* Total revenue generated per ordering source"
              height={320}
              valueType="money"
            />

            <ReportDonutCard
              data={{ items: chartTotalOrdersItems }}
              title="Orders Distribution by Source"
              metric="total_orders"
              labelKey="source"
              footer="* Percentage share of total orders by source"
              height={320}
              valueType="count"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
            <ReportHorizontalBarChartCard
              data={{ items: customersBySource }}
              title="Customers by Source"
              metric="unique_customers"
              labelKey="source"
              footer="* Number of unique customers acquired per source"
              height={320}
              valueType="count"
            />

            <ReportHorizontalBarChartCard
              data={{ items: avgOrderValueBySource }}
              title="Average Order Value by Source"
              metric="avg_order_value"
              labelKey="source"
              footer="* Average order count per source"
              height={320}
            />
          </div>
        </>
      )}

      <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>
        {shouldShowIntro ? (
          <ApplyMessage message="Apply filters to load the source summary report." />
        ) : (
          <StatusHandler
            refetch={refetch}
            isLoading={isLoading}
            error={error}
            isEmpty={!isLoading && !error && allItems.length === 0}
            loadingMessage="Loading source summary report"
            errorMessage="Failed to load source summary report"
          >
            <div className="w-full">
              <Card>

                <TableCard
                  columns={columns}
                  visibleColumns={visibleColumns}
                  currentItems={allItems}
                  isFetching={isFetching}
                  headerActions={
                    <TablePageSizeSelect
                      value={pageSize}
                      totalCount={data?.total_results ?? 0}
                      onChange={(val) => { setPageSize(val); setCurrentPage(0); }}
                    />
                  }
                />
                {hasData && (
                  <PaginationAllItems
                    currentItems={allItems}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    pageCount={pageCount}
                    isLoading={isFetching}
                  />
                )}
              </Card>
            </div>
          </StatusHandler>

        )}
      </div>
    </>
  );
}
export default SourceSummaryReport;