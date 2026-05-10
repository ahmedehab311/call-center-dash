"use client";

import { useMemo, useState, useEffect } from "react";
import TableCard from "@/app/[lang]/components/BaseTable/table";
import { useSortedColumn } from "../../hooks/useSortedColumn";
import { colLabel } from "../../components/utils/reportColumns";
import PaginationAllItems from "@/app/[lang]/components/Pagination";
import StatusHandler from "@/lib/StatusHandler";
import FilterRepots from "../../components/reportsFiltersCard";
import { areFiltersEqual, normalizeFilters } from "../../components/utils/filterUtils";
import { useServerPagination } from "../../hooks/useServerPagination";
import {TablePageSizeSelect} from "../../components/tablePageSizeSelect";
import ReportKpiRow, { formatNumber } from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import ApplyMessage from "../../components/applyMessage";
import { Card } from "@/components/ui/card";
import { useAppSettings } from "@/provider/appSettingsProvider";
import { getDefaultReportFilters } from "../../components/utils/reportFilters";

function GiftCardsExpiring() {
  const DEFAULT_FETCH_LIMIT = 10;

  const {formatNumber,
    formatMoney, businessDayStartTime } = useAppSettings();

  const [draftFilters, setDraftFilters] = useState(() =>
  getDefaultReportFilters(undefined, businessDayStartTime)
);
  const [pageSize, setPageSize] = useState(10);

  const [appliedFilters, setAppliedFilters] = useState(null);
  const [refetchKey, setRefetchKey] = useState(0);

  const hasApplied = appliedFilters !== null;
  const endpoint = "/gift-cards/expiring";

  const {data,
    items: serverItems,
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
    itemsKey: "cards",
  });

  const sortedBy = useSortedColumn(data);

  const allItems = serverItems ?? [];
  const displayedItems = allItems;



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
        label: colLabel("Card Number", "card_number", sortedBy),
        render: (row) => row.card_number || "-",
      },
      {
        key: "card_group",
        label: colLabel("Card Group", "card_group", sortedBy),
        render: (row) => row.card_group || "-",
      },
      {
        key: "coins",
        label: colLabel("Issued Value", "coins", sortedBy),
        center: true,
        render: (row) => `${formatNumber(row.coins)} Coins`,
        exportValue: (row) => Number(row.coins ?? 0),
      },
      {
        key: "spent",
        label: colLabel("Spent", "spent", sortedBy),
        center: true,
        render: (row) => `${formatNumber(row.spent)} Coins`,
        exportValue: (row) => Number(row.spent ?? 0),
      },
      {
        key: "remaining",
        label: colLabel("Remaining", "remaining", sortedBy),
        center: true,
        render: (row) => `${formatNumber(row.remaining)} Coins`,
        exportValue: (row) => Number(row.remaining ?? 0),
      },
      {
        key: "expired_at",
        label: colLabel("Expiry Date", "expired_at", sortedBy),
        center: true,
        render: (row) => formatDateTime(row.expired_at),
        exportValue: (row) => row.expired_at ?? "",
      },
      {
        key: "days_until_expiry",
        label: colLabel("Days Until Expiry", "days_until_expiry", sortedBy),
        center: true,
        render: (row) => formatDaysUntilExpiry(row.days_until_expiry),
        exportValue: (row) => row.days_until_expiry ?? "",
      },
      {
        key: "status",
        label: colLabel("Status", "status", sortedBy),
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
    [sortedBy]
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
  const daysThreshold = Number(data?.days_threshold ?? 0);

  return [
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
}, [data, formatNumber]);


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
const handleApply = (filtersToApply = draftFilters) => {
  const next = normalizeFilters(filtersToApply);
  setAppliedFilters(next);
  setRefetchKey((k) => k + 1);
  setCurrentPage(0);
};
  const handleReset = () => {
  const defaultFilters = getDefaultReportFilters();

  setDraftFilters(defaultFilters);
  setAppliedFilters(defaultFilters);
  setRefetchKey((k) => k + 1);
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
        enabledFilters={["date", "restaurant", "area", "branch"]}
        maxLimit={DEFAULT_FETCH_LIMIT}
      
                onRefresh={handleRefresh}/>

      {hasData && (
        <>
          <ReportKpiRow tiles={tiles} />
{/* 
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

</div> */}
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

export default GiftCardsExpiring;