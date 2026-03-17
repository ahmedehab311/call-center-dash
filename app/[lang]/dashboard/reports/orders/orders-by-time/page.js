// "use client";
// import { useMemo, useState, useEffect } from "react";
// import TableCard from "@/app/[lang]/components/BaseTable/table";
// import PaginationAllItems from "@/app/[lang]/components/Pagination";
// import StatusHandler from "@/lib/StatusHandler";
// import FilterRepots from "../../components/reportsFiltersCard";
// import { areFiltersEqual, normalizeFilters } from "../../components/filterUtils";
// import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
// import ReportKpiRow, { formatNumber } from "../../components/reportStatsCard";
// import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
// import ReportDonutCard from "../../components/donutChart";
// import { buildExportFromColumns } from "../../components/tableExportUtils";
// import ApplyMessage from "../../components/applyMessage";

// function OrdersByTime() {
//     const DEFAULT_FETCH_LIMIT = 100;

//     const [draftFilters, setDraftFilters] = useState({
//         dateFrom: "",
//         dateTo: "",
//         restaurantId: "",
//         areaId: "",
//         branchId: "",
//         limit: String(DEFAULT_FETCH_LIMIT),
//     });

//     const [appliedFilters, setAppliedFilters] = useState(null);
//     const [currentPage, setCurrentPage] = useState(0);

//     const hasApplied = appliedFilters !== null;
//     const pageSize = 10;
//     const endpoint = "/order-sales/hourly";

//     const { data, isLoading, error, refetch } = useReportQuery({
//         endpoint,
//         filters: appliedFilters ?? {},
//         enabled: hasApplied,
//         limit: Number(appliedFilters?.limit) || DEFAULT_FETCH_LIMIT,
//     });

//     const allItems = data?.hourly_data ?? [];
//     const totalCount = allItems.length;
//     const pageCount = Math.max(1, Math.ceil(totalCount / pageSize));

//     const pagedItems = useMemo(() => {
//         const start = currentPage * pageSize;
//         return allItems.slice(start, start + pageSize);
//     }, [allItems, currentPage, pageSize]);

//     useEffect(() => {
//         if (currentPage > pageCount - 1) setCurrentPage(0);
//     }, [pageCount, currentPage]);

//     const money = (n) => {
//         const x = Number(n ?? 0);
//         return `${x.toLocaleString("en-US", {
//             minimumFractionDigits: 2,
//             maximumFractionDigits: 2,
//         })} EGP`;
//     };

//     const pct = (n) => `${Number(n ?? 0).toFixed(2)}%`;

//     const formatHourLabel = (hour) => {
//         const h = Number(hour ?? 0);
//         const suffix = h >= 12 ? "PM" : "AM";
//         const hour12 = h % 12 === 0 ? 12 : h % 12;
//         return `${hour12}:00 ${suffix}`;
//     };

//     const columns = useMemo(() => {
//         return [
//             {
//                 key: "hour",
//                 label: "Hour",
//                 center: true,
//                 render: (row) => formatHourLabel(row.hour),
//                 exportValue: (row) => formatHourLabel(row.hour),
//             },
//             {
//                 key: "orders_count",
//                 label: "Orders Count",
//                 center: true,
//                 render: (row) => Number(row.orders_count ?? 0).toLocaleString("en-US"),
//                 exportValue: (row) => Number(row.orders_count ?? 0),
//             },
//             {
//                 key: "total_sales",
//                 label: "Total Sales",
//                 center: true,
//                 render: (row) => money(row.total_sales),
//                 exportValue: (row) => Number(row.total_sales ?? 0),
//             },
//             {
//                 key: "percentage_of_total",
//                 label: "% of Total",
//                 center: true,
//                 render: (row) => pct(row.percentage_of_total),
//                 exportValue: (row) => Number(row.percentage_of_total ?? 0),
//             },
//         ];
//     }, []);

//     const visibleColumns = useMemo(
//         () => ({
//             hour: true,
//             orders_count: true,
//             total_sales: true,
//             percentage_of_total: true,
//         }),
//         []
//     );

//     const exportConfig = useMemo(() => {
//         return buildExportFromColumns({
//             columns,
//             visibleColumns,
//             rows: allItems,
//             ctx: { data },
//         });
//     }, [columns, visibleColumns, allItems, data]);

//     const isDirty = useMemo(() => {
//         if (appliedFilters === null) return true;
//         return !areFiltersEqual(draftFilters, appliedFilters);
//     }, [draftFilters, appliedFilters]);

//     const handleApply = () => {
//         const next = normalizeFilters(draftFilters);
//         setAppliedFilters(next);
//         setCurrentPage(0);
//     };

//     const handleReset = () => {
//         const empty = {
//             dateFrom: "",
//             dateTo: "",
//             restaurantId: "",
//             areaId: "",
//             branchId: "",
//             limit: String(DEFAULT_FETCH_LIMIT),
//         };
//         setDraftFilters(empty);
//         setAppliedFilters(null);
//         setCurrentPage(0);
//     };

//     const top10ByOrders = useMemo(() => {
//         return [...allItems]
//             .sort((a, b) => Number(b?.orders_count ?? 0) - Number(a?.orders_count ?? 0))
//             .slice(0, 10);
//     }, [allItems]);

//     const tiles = useMemo(() => {
//         return [
//             {
//                 key: "total-orders",
//                 icon: "🧾",
//                 label: "Total orders",
//                 value: formatNumber(data?.total_orders ?? 0),
//             },
//             {
//                 key: "total-sales",
//                 icon: "💰",
//                 label: "Total sales",
//                 value: `${formatNumber(data?.total_sales ?? 0)} EGP`,
//             },
//             {
//                 key: "peak-hour",
//                 icon: "📈",
//                 label: "Peak hour",
//                 value:
//                     data?.peak_hour === 0 || data?.peak_hour
//                         ? `${formatHourLabel(data?.peak_hour)}`
//                         : "-",
//                 sub: `Orders: ${formatNumber(data?.peak_hour_orders ?? 0)}`,
//             },
//             {
//                 key: "lowest-hour",
//                 icon: "📉",
//                 label: "Lowest hour",
//                 value:
//                     data?.lowest_hour === 0 || data?.lowest_hour
//                         ? `${formatHourLabel(data?.lowest_hour)}`
//                         : "-",
//                 sub: `Orders: ${formatNumber(data?.lowest_hour_orders ?? 0)}`,
//             },
//         ];
//     }, [data]);

//     const hasData = hasApplied && !isLoading && !error && allItems.length > 0;
//     const showEmptyBeforeLoad = !hasApplied;

//     return (
//         <>
//             <FilterRepots
//                 exportConfig={{
//                     ...exportConfig,
//                     fileName: "orders-by-time",
//                 }}
//                 filters={draftFilters}
//                 setFilters={setDraftFilters}
//                 currentItems={allItems}
//                 onApply={handleApply}
//                 onReset={handleReset}
//                 applyDisabled={!isDirty}
//                 applyLabel={appliedFilters === null ? "Load" : "Apply"}
//                 enabledFilters={["date", "restaurant", "area", "branch"]}

//             />

//             {hasData && (
//                 <>
//                     <ReportKpiRow tiles={tiles} />

//                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
//                         <ReportHorizontalBarChartCard
//                             data={{ items: top10ByOrders }}
//                             title="Top hours by orders"
//                             metric="orders_count"
//                             getLabel={(row) => formatHourLabel(row.hour)}
//                             valueLabel="Orders Count"
//                             footer="* Showing top hours"
//                             height={320}
//                         />

//                         <ReportDonutCard
//                             data={{ items: allItems }}
//                             title="Orders distribution by hour (Top 5 + Others)"
//                             metric="orders_count"
//                             getLabel={(row) => formatHourLabel(row.hour)}
//                             footer="* Metric: Orders Count"
//                             height={320}
//                         />
//                     </div>
//                 </>
//             )}

//             <div className="min-h-[260px] flex items-center justify-center">
//                 {showEmptyBeforeLoad ? (
//                     <ApplyMessage />
//                 ) : (
//                     <div className="w-full">
//                         <StatusHandler
//                             refetch={refetch}
//                             isLoading={isLoading}
//                             error={error}
//                             isEmpty={!isLoading && !error && allItems.length === 0}
//                             loadingMessage="Loading report"
//                             errorMessage="Failed to load report"
//                         >
//                             <TableCard
//                                 columns={columns}
//                                 visibleColumns={visibleColumns}
//                                 currentItems={pagedItems}
//                             />
//                         </StatusHandler>
//                     </div>
//                 )}
//             </div>

//             {hasData && (
//                 <PaginationAllItems
//                     currentItems={pagedItems}
//                     currentPage={currentPage}
//                     setCurrentPage={setCurrentPage}
//                     pageCount={pageCount}
//                     isLoading={isLoading}
//                 />
//             )}
//         </>
//     );
// }

// export default OrdersByTime;
"use client";

import { useMemo, useState } from "react";
import StatusHandler from "@/lib/StatusHandler";
import FilterRepots from "../../components/reportsFiltersCard";
import { areFiltersEqual, normalizeFilters } from "../../components/filterUtils";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import ReportKpiRow, { formatNumber } from "../../components/reportStatsCard";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import ApplyMessage from "../../components/applyMessage";
import OrdersByHourFullChartCard from "../../components/ordersByHourFullChartCard";

function OrdersByTime() {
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

  const hasApplied = appliedFilters !== null;
  const endpoint = "/order-sales/hourly";

  const { data, isLoading, error, refetch } = useReportQuery({
    endpoint,
    filters: appliedFilters ?? {},
    enabled: hasApplied,
    limit: Number(appliedFilters?.limit) || DEFAULT_FETCH_LIMIT,
  });

  const allItems = data?.hourly_data ?? [];

  const money = (n) => {
    const x = Number(n ?? 0);
    return `${x.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} EGP`;
  };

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
        label: "Hour",
        exportValue: (row) => row?.display_hour || formatHourLabel(row.hour),
      },
      {
        key: "time_range",
        label: "Time Range",
        exportValue: (row) => row?.time_range || "-",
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
    ];
  }, []);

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
    return !areFiltersEqual(draftFilters, appliedFilters);
  }, [draftFilters, appliedFilters]);

  const handleApply = () => {
    const next = normalizeFilters(draftFilters);
    setAppliedFilters(next);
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
        value: `${formatNumber(data?.total_sales ?? 0)} EGP`,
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
  }, [data]);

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
        exportConfig={{
          ...exportConfig,
          fileName: "orders-by-time",
        }}
        filters={draftFilters}
        setFilters={setDraftFilters}
        currentItems={allItems}
        onApply={handleApply}
        onReset={handleReset}
        applyDisabled={!isDirty}
        applyLabel={appliedFilters === null ? "Load" : "Apply"}
        enabledFilters={["date", "restaurant", "area", "branch"]}
      />

      {hasData && <ReportKpiRow tiles={tiles} />}

      <div className="flex items-center justify-center mt-3">
        {showEmptyBeforeLoad ? (
          <ApplyMessage />
        ) : (
          <div className="w-full">
            <StatusHandler
              refetch={refetch}
              isLoading={isLoading}
              error={error}
              isEmpty={!isLoading && !error && allItems.length === 0}
              loadingMessage="Loading report"
              errorMessage="Failed to load report"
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