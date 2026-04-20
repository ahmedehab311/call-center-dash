"use client";

import { useMemo, useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";
import TableCard from "@/app/[lang]/components/BaseTable/table";
import PaginationAllItems from "@/app/[lang]/components/Pagination";
import StatusHandler from "@/lib/StatusHandler";
import FilterRepots from "../../components/reportsFiltersCard";
import { areFiltersEqual, normalizeFilters } from "../../components/filterUtils";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import ReportKpiRow, { formatNumber } from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import ApplyMessage from "../../components/applyMessage";
import { Card } from "@/components/ui/card";

function SourceSummaryReport() {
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
  const fetchLimit = DEFAULT_FETCH_LIMIT;

  const endpoint = "/source-summary/summary";

  const appliedLimit = Number(appliedFilters?.limit) || fetchLimit;

  const { data, isLoading, error, refetch } = useReportQuery({
    endpoint,
    filters: appliedFilters ?? {},
    enabled: hasApplied,
    limit: appliedLimit,
    refetchKey,
  });

  const allItems = data?.sources ?? [];
  const totalCount = Number(data?.total_results ?? allItems.length);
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
    return x.toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  };

  const pct = (n) => {
    const x = Number(n ?? 0);
    return `${x.toFixed(2)}%`;
  };

  const columns = useMemo(
    () => [
      {
        key: "rank",
        label: <span className="flex items-center gap-1">Rank <ArrowUp size={14} /></span>,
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
        label: "Source",
        render: (row) => row.source || "-",
      },
      {
        key: "total_orders",
        label: "Total Orders",
        center: true,
        render: (row) =>
          Number(row.total_orders ?? 0).toLocaleString("en-US"),
      },
      {
        key: "orders_percentage",
        label: "Orders %",
        center: true,
        render: (row) => pct(row.orders_percentage),
      },
      {
        key: "total_sales",
        label: "Total Sales",
        center: true,
        render: (row) => money(row.total_sales),
      },
      {
        key: "sales_percentage",
        label: "Sales %",
        center: true,
        render: (row) => pct(row.sales_percentage),
      },
      {
        key: "unique_customers",
        label: "Customers",
        center: true,
        render: (row) =>
          Number(row.unique_customers ?? 0).toLocaleString("en-US"),
      },
      {
        key: "customers_percentage",
        label: "Customers %",
        center: true,
        render: (row) => pct(row.customers_percentage),
      },
      {
        key: "avg_order_value",
        label: "Avg Order Value",
        center: true,
        render: (row) => money(row.avg_order_value),
      },
    ],
    []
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
        value: formatNumber(totalSalesAll),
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
        value: formatNumber(avgOrderValueAll),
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
      {
        key: "top-orders-share",
        icon: "🚀",
        label: "Top orders share",
        value: `${topOrdersShare.toFixed(2)}%`,
        sub: topRanked?.source ? `${topRanked.source} leads orders` : undefined,
      },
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

  const salesBySource = useMemo(() => {
    return [...allItems]
      .sort((a, b) => Number(b?.total_sales ?? 0) - Number(a?.total_sales ?? 0))
      .slice(0, 10);
  }, [allItems]);

  const ordersBySource = useMemo(() => {
    return [...allItems]
      .sort(
        (a, b) => Number(b?.total_orders ?? 0) - Number(a?.total_orders ?? 0)
      )
      .slice(0, 10);
  }, [allItems]);

  const customersBySource = useMemo(() => {
    return [...allItems]
      .sort(
        (a, b) =>
          Number(b?.unique_customers ?? 0) - Number(a?.unique_customers ?? 0)
      )
      .slice(0, 10);
  }, [allItems]);

  const avgOrderValueBySource = useMemo(() => {
    return [...allItems]
      .sort(
        (a, b) =>
          Number(b?.avg_order_value ?? 0) - Number(a?.avg_order_value ?? 0)
      )
      .slice(0, 10);
  }, [allItems]);

  const hasData = hasApplied && !isLoading && !error && allItems.length > 0;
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
        maxLimit={DEFAULT_FETCH_LIMIT}
      />

      {hasData && (
        <>
          <ReportKpiRow tiles={tiles} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
            <ReportHorizontalBarChartCard
              data={{ items: salesBySource }}
              title="Sales by Source"
              metric="total_sales"
              labelKey="source"
              height={320}
            />

            <ReportDonutCard
              data={{ items: allItems }}
              title="Orders Distribution by Source"
              metric="total_orders"
              labelKey="source"
              height={320}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
            <ReportHorizontalBarChartCard
              data={{ items: customersBySource }}
              title="Customers by Source"
              metric="unique_customers"
              labelKey="source"
              height={320}
            />

            <ReportHorizontalBarChartCard
              data={{ items: avgOrderValueBySource }}
              title="Average Order Value by Source"
              metric="avg_order_value"
              labelKey="source"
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
          </div>
              </StatusHandler>

        )}
      </div>
    </>
  );
}
export default SourceSummaryReport;