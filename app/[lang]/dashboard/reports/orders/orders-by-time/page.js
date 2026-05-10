"use client";

import { useMemo, useState, useEffect } from "react";
import { useSortedColumn } from "../../hooks/useSortedColumn";
import { colLabel } from "../../components/utils/reportColumns";
import StatusHandler from "@/lib/StatusHandler";
import FilterRepots from "../../components/reportsFiltersCard";
import { areFiltersEqual, normalizeFilters } from "../../components/utils/filterUtils";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import ReportKpiRow, { formatNumber } from "../../components/reportStatsCard";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import ApplyMessage from "../../components/applyMessage";
import OrdersByHourFullChartCard from "../../components/ordersByHourFullChartCard";
import { useAppSettings } from "@/provider/appSettingsProvider";
import { getDefaultReportFilters } from "../../components/utils/reportFilters";

function OrdersByTime() {
  const DEFAULT_FETCH_LIMIT = 100;
 const {formatNumber, formatMoney, formatPercent,  businessDayStartTime } = useAppSettings();
  const [draftFilters, setDraftFilters] = useState(() =>
  getDefaultReportFilters(undefined, businessDayStartTime)
);

  const [appliedFilters, setAppliedFilters] = useState(null);
  const [refetchKey, setRefetchKey] = useState(0);

  const hasApplied = appliedFilters !== null;
  const endpoint = "/order-sales/hourly";

  const {data, isLoading, error, refetch } = useReportQuery({
    endpoint,
    filters: appliedFilters ?? {},
    enabled: hasApplied,
    limit: Number(appliedFilters?.limit) || DEFAULT_FETCH_LIMIT,
    refetchKey,
  });

  const sortedBy = useSortedColumn(data);

  const allItems = data?.hourly_data ?? [];

 

  const formatHourLabel = (value) => {
    if (typeof value === "string" && value.trim()) return value;

    const h = Number(value ?? 0);
    const suffix = h >= 12 ? "PM" : "AM";
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:00 ${suffix}`;
  };

  const columns = useMemo(() => {
    return [
      {
        key: "hour",
        label: colLabel("Hour", "hour", sortedBy),
        exportValue: (row) => row?.display_hour || formatHourLabel(row.hour),
      },
      {
        key: "time_range",
        label: colLabel("Time Range", "time_range", sortedBy),
        exportValue: (row) => row?.time_range || "-",
      },
      {
        key: "orders_count",
        label: colLabel("Orders Count", "orders_count", sortedBy),
        exportValue: (row) => Number(row.orders_count ?? 0),
      },
      {
        key: "total_sales",
        label: colLabel("Total Sales", "total_sales", sortedBy),
        exportValue: (row) => Number(row.total_sales ?? 0),
      },
      {
        key: "percentage_of_total",
        label: colLabel("% of Total", "percentage_of_total", sortedBy),
        exportValue: (row) => Number(row.percentage_of_total ?? 0),
      },
    ];
  }, [sortedBy]);

  const visibleColumns = useMemo(
    () => ({
      hour: true,
      time_range: true,
      orders_count: true,
      total_sales: true,
      percentage_of_total: true,
    }),
    []
  );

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

  const tiles = useMemo(() => {
    return [
      {
        key: "total-orders",
        icon: "🧾",
        label: "Total orders",
        value: formatNumber(data?.total_orders ?? 0),
      },
      {
        key: "total-sales",
        icon: "💰",
        label: "Total sales",
        value: formatMoney(data?.total_sales ?? 0),
      },
      {
        key: "peak-hour",
        icon: "📈",
        label: "Peak hour",
        value:
          data?.peak_hour === 0 || data?.peak_hour
            ? data?.peak_hour_time || formatHourLabel(data?.peak_hour)
            : "-",
        sub: `Orders: ${formatNumber(data?.peak_hour_orders ?? 0)}`,
      },
      {
        key: "lowest-hour",
        icon: "📉",
        label: "Lowest hour",
        value:
          data?.lowest_hour === 0 || data?.lowest_hour
            ? data?.lowest_hour_time || formatHourLabel(data?.lowest_hour)
            : "-",
        sub: `Orders: ${formatNumber(data?.lowest_hour_orders ?? 0)}`,
      },
    ];
  }, [data, formatNumber, formatMoney]);

  const chartData = useMemo(() => {
    return allItems.map((row) => ({
      ...row,
      orders_count: Number(row?.orders_count ?? 0),
      total_sales: Number(row?.total_sales ?? 0),
      percentage_of_total: Number(row?.percentage_of_total ?? 0),
      display_hour:
        row?.display_hour ||
        (row?.hour === 0 || row?.hour ? formatHourLabel(row.hour) : "--:--"),
    }));
  }, [allItems]);

  const hasData = hasApplied && !isLoading && !error && allItems.length > 0;
  const showEmptyBeforeLoad = !hasApplied;

  return (
    <>
      <FilterRepots
        // exportConfig={{
        //   ...exportConfig,
        //   fileName: "orders-by-time",
        // }}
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
                onRefresh={handleRefresh}/>

      {hasData && <ReportKpiRow tiles={tiles} />}

      <div className="min-h-[260px] flex items-center justify-center mt-3">
        {showEmptyBeforeLoad ? (
          <ApplyMessage message="Apply filters to load the orders by time report." />
        ) : (
          <div className="w-full">
            <StatusHandler
              refetch={refetch}
              isLoading={isLoading}
              error={error}
              isEmpty={!isLoading && !error && allItems.length === 0}
              loadingMessage="Loading orders by time report"
              errorMessage="Failed to load orders by time report"
            >
              <OrdersByHourFullChartCard
                title="Orders by hour"
                data={{
                  items: chartData,
                  peakHour: data?.peak_hour,
                  lowestHour: data?.lowest_hour,
                }}
                height={470}
              />

            </StatusHandler>
          </div>
        )}
      </div>
    </>
  );
}

export default OrdersByTime;    