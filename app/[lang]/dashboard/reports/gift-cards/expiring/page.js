"use client";

import { useMemo, useState, useEffect } from "react";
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
function GiftCardsExpiring() {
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
  const [currentPage, setCurrentPage] = useState(0);

  const hasApplied = appliedFilters !== null;
  const endpoint = "/gift-cards/expiring";
  const appliedPageSize = Number(appliedFilters?.limit) || DEFAULT_FETCH_LIMIT;
const [refetchKey, setRefetchKey] = useState(0);
  const { data, isLoading, isFetching, error, refetch } = useReportQuery({
    endpoint,
    filters: appliedFilters ?? {},
    enabled: hasApplied,
    useLegacyPagination: false,
    extraParams: {
      page: currentPage + 1,
      page_size: appliedPageSize,
    },
    refetchKey
  });

  // const allItems = [];
  const allItems = data?.cards ?? [];
  const pageCount = Number(data?.total_pages ?? 1);
  const displayedItems = allItems;

  useEffect(() => {
    if (!data || !data.total_pages) return;
    if (currentPage > data.total_pages - 1) {
      setCurrentPage(0);
    }
  }, [data, currentPage]);

  const money = (n) => {
    const x = Number(n ?? 0);
    return `${x.toLocaleString("en-US", {
      maximumFractionDigits: 2,
    })} Coins`;
  };

  const formatDateTime = (value) => {
    if (!value) return "-";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const normalizeStatus = (status) => {
    const value = String(status ?? "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_");
    return value || "unknown";
  };

  const formatDaysUntilExpiry = (value) => {
    const num = Number(value);

    if (Number.isNaN(num)) return "-";
    if (num < 0) return `${Math.abs(num)} days ago`;
    if (num === 0) return "Today";
    return `${num} days`;
  };

  const columns = useMemo(
    () => [
      {
        key: "card_number",
        label: "Card Number",
        render: (row) => row.card_number || "-",
      },
      {
        key: "card_group",
        label: "Card Group",
        render: (row) => row.card_group || "-",
      },
      {
        key: "coins",
        label: "Issued Value",
        center: true,
        render: (row) => money(row.coins),
        exportValue: (row) => Number(row.coins ?? 0),
      },
      {
        key: "spent",
        label: "Spent",
        center: true,
        render: (row) => money(row.spent),
        exportValue: (row) => Number(row.spent ?? 0),
      },
      {
        key: "remaining",
        label: "Remaining",
        center: true,
        render: (row) => money(row.remaining),
        exportValue: (row) => Number(row.remaining ?? 0),
      },
      {
        key: "expired_at",
        label: "Expiry Date",
        center: true,
        render: (row) => formatDateTime(row.expired_at),
        exportValue: (row) => row.expired_at ?? "",
      },
      {
        key: "days_until_expiry",
        label: "Days Until Expiry",
        center: true,
        render: (row) => formatDaysUntilExpiry(row.days_until_expiry),
        exportValue: (row) => row.days_until_expiry ?? "",
      },
      {
        key: "status",
        label: "Status",
        center: true,
        render: (row) => {
          const status = normalizeStatus(row.status);

          let classes =
            "border-slate-200 bg-slate-50 text-slate-700";
          let label = row.status || "Unknown";

          if (status === "expired") {
            classes = "border-red-200 bg-red-50 text-red-700";
            label = "Expired";
          } else if (status === "expiring_soon") {
            classes = "border-amber-200 bg-amber-50 text-amber-700";
            label = "Expiring Soon";
          } else if (status === "active") {
            classes = "border-emerald-200 bg-emerald-50 text-emerald-700";
            label = "Active";
          }

          return (
            <span
              className={`inline-flex items-center rounded-full border px-2 py-1 text-xs font-semibold ${classes}`}
            >
              {label}
            </span>
          );
        },
        exportValue: (row) => row.status ?? "",
      },
    ],
    []
  );

  const visibleColumns = useMemo(
    () => ({
      card_number: true,
      card_group: true,
      coins: true,
      spent: true,
      remaining: true,
      expired_at: true,
      days_until_expiry: true,
      status: true,
    }),
    []
  );



const tiles = useMemo(() => {
  const totalExpired = Number(data?.total_expired ?? 0);
  const totalExpiringSoon = Number(data?.total_expiring_soon ?? 0);
  const totalActive = Number(data?.total_active ?? 0);
  const totalRemainingValue = Number(data?.total_remaining_value ?? 0);
  const totalMatchingCards = Number(data?.total_results ?? 0);
  const daysThreshold = Number(data?.days_threshold ?? 0);

  return [
    {
      key: "matching-cards",
      icon: "🪪",
      label: "Matching cards",
      value: formatNumber(totalMatchingCards),
    },
    {
      key: "expired-cards",
      icon: "⛔",
      label: "Expired cards",
      value: formatNumber(totalExpired),
    },
    {
      key: "expiring-soon-cards",
      icon: "⏳",
      label: "Expiring soon",
      value: formatNumber(totalExpiringSoon),
      sub: `Within ${daysThreshold} days`,
    },
    {
      key: "active-cards",
      icon: "✅",
      label: "Active cards",
      value: formatNumber(totalActive),
    },
    {
      key: "remaining-balance",
      icon: "🏦",
      label: "Remaining balance",
      value: `${formatNumber(totalRemainingValue)} Coins`,
    },
  ];
}, [data]);


const expiryStatusPercentData = useMemo(() => {
  const total = Number(data?.total_results ?? 0);

  return [
    {
      status: "Expired %",
      value: total > 0 ? (Number(data?.total_expired ?? 0) / total) * 100 : 0,
    },
    {
      status: "Expiring Soon %",
      value:
        total > 0 ? (Number(data?.total_expiring_soon ?? 0) / total) * 100 : 0,
    },
    {
      status: "Active %",
      value: total > 0 ? (Number(data?.total_active ?? 0) / total) * 100 : 0,
    },
  ].filter((item) => Number(item.value ?? 0) > 0);
}, [data]);
const kpiSnapshotChartData = useMemo(() => {
  const rawItems = [
    {
      label: "Total Results",
      rawValue: Number(data?.total_results ?? 0),
    },
    {
      label: "Expired",
      rawValue: Number(data?.total_expired ?? 0),
    },
    {
      label: "Expiring Soon",
      rawValue: Number(data?.total_expiring_soon ?? 0),
    },
    {
      label: "Active",
      rawValue: Number(data?.total_active ?? 0),
    },
    {
      label: "Threshold Days",
      rawValue: Number(data?.days_threshold ?? 0),
    },
  ];

  const maxValue = Math.max(...rawItems.map((item) => item.rawValue), 1);

  return rawItems.map((item) => ({
    ...item,
    value: (item.rawValue / maxValue) * 100,
  }));
}, [data]);


  const exportConfig = useMemo(() => {
    return buildExportFromColumns({
      columns,
      visibleColumns,
      rows: allItems,
      ctx: { data },
    });
  }, [columns, visibleColumns, allItems, data]);

  // const isDirty = useMemo(() => {
  //   if (appliedFilters === null) return true;
  //   return !areFiltersEqual(draftFilters, appliedFilters);
  // }, [draftFilters, appliedFilters]);
const isDirty = useMemo(() => {
  if (appliedFilters === null) return true;
  if (hasApplied && allItems.length === 0 && !error) return true;
  return !areFiltersEqual(draftFilters, appliedFilters);
}, [draftFilters, appliedFilters, hasApplied, allItems, error]);
//   const handleApply = (filtersToApply = draftFilters) => {
//     const next = normalizeFilters(filtersToApply);
//     setAppliedFilters(next);
//     setCurrentPage(0);
//   };
const handleApply = (filtersToApply = draftFilters) => {
  const next = normalizeFilters(filtersToApply);
  setAppliedFilters(next);
  setCurrentPage(0);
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
    setCurrentPage(0);
  };

  const isInitialLoading = isLoading && !data;
  const hasData = hasApplied && !error && allItems.length > 0;
  const shouldShowIntro = !hasApplied;

  return (
    <>
      <FilterRepots
        exportConfig={{
          ...exportConfig,
          fileName: "gift-cards-expiring",
        }}
        filters={draftFilters}
        setFilters={setDraftFilters}
        currentItems={allItems}
        onApply={handleApply}
        onReset={handleReset}
        applyDisabled={!isDirty}
        resetDisabled={!hasApplied}
        applyLabel={appliedFilters === null ? "Load" : "Apply"}
        enabledFilters={["date", "restaurant", "area", "branch", "limit"]}
        maxLimit={DEFAULT_FETCH_LIMIT}
      />

      {hasData && (
        <>
          <ReportKpiRow tiles={tiles} />

<div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
  <ReportHorizontalBarChartCard
    data={{ items: expiryStatusPercentData }}
    title="Expiry Status Percentage"
    metric="value"
    labelKey="status"
    height={320}
  />
<ReportHorizontalBarChartCard
  data={{ items: kpiSnapshotChartData }}
  title="KPI Snapshot"
  metric="value"
  getLabel={(row) =>
    `${row.label} (${Number(row.rawValue ?? 0).toLocaleString("en-US")})`
  }
  valueLabel="Relative scale"
  height={320}
  footer="* Bars are scaled for visual comparison"
/>
  {/* <ReportDonutCard
    data={{ items: expiryStatusChartData }}
    title="Cards by Expiry Status"
    metric="count"
    labelKey="status"
    height={320}
    valueFormatter={(value) =>
      Number(value ?? 0).toLocaleString("en-US")
    }
  /> */}
</div>
        </>
      )}

      <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>
        {shouldShowIntro ? (
          <ApplyMessage message="Apply filters to load the gift cards expiring report." />
        ) : (
              <StatusHandler
                refetch={refetch}
                isLoading={isInitialLoading}
                error={error}
                isEmpty={!isInitialLoading && !error && allItems.length === 0}
                loadingMessage="Loading gift cards expiring report"
                errorMessage="Failed to load gift cards expiring report"
              >
          <div className="w-full">
            <Card>
                <TableCard
                  columns={columns}
                  visibleColumns={visibleColumns}
                  currentItems={displayedItems}
                  isFetching={isFetching}
                />
              {hasData && (
                <PaginationAllItems
                  currentItems={displayedItems}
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

export default GiftCardsExpiring;