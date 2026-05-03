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
import ReportKpiRow from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import ApplyMessage from "../../components/applyMessage";
import { Card } from "@/components/ui/card";

import { useAppSettings } from "@/provider/appSettingsProvider";

function GiftCardsRemainingBalance() {
  const DEFAULT_FETCH_LIMIT = 10;

  const {
    formatNumber,
    formatMoney,
  } = useAppSettings();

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
  const endpoint = "/gift-cards/remaining-balance";

  const {
    data,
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
        key: "created_at",
        label: colLabel("Created At", "created_at", sortedBy),
        center: true,
        render: (row) => formatDateTime(row.created_at),
        exportValue: (row) => row.created_at ?? "",
      },
      {
        key: "expired_at",
        label: colLabel("Expiry Date", "expired_at", sortedBy),
        center: true,
        render: (row) => formatDateTime(row.expired_at),
        exportValue: (row) => row.expired_at ?? "",
      },
      {
        key: "is_expired",
        label: colLabel("Status", "is_expired", sortedBy),
        center: true,
        render: (row) => {
          const expired = Boolean(row.is_expired);
          return (
            <span
              className={`inline-flex items-center rounded-full border px-2 py-1 text-xs font-semibold ${
                expired
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
              }`}
            >
              {expired ? "Expired" : "Active"}
            </span>
          );
        },
        exportValue: (row) => (row.is_expired ? "Expired" : "Active"),
      },
      {
        key: "days_until_expiry",
        label: colLabel("Days Until Expiry", "days_until_expiry", sortedBy),
        center: true,
        render: (row) => {
          if (row.is_expired) return "Expired";
          if (row.days_until_expiry === null || row.days_until_expiry === undefined) {
            return "-";
          }
          return formatNumber(row.days_until_expiry);
        },
        exportValue: (row) =>
          row.days_until_expiry === null || row.days_until_expiry === undefined
            ? ""
            : row.days_until_expiry,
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
      created_at: true,
      expired_at: true,
      is_expired: true,
      days_until_expiry: true,
    }),
    []
  );

  // const groupedByCardGroup = useMemo(() => {
  //   const map = new Map();

  //   allItems.forEach((item) => {
  //     const key = item?.card_group || "Unknown";
  //     const current = map.get(key) || {
  //       card_group: key,
  //       total_remaining: 0,
  //       cards_count: 0,
  //     };

  //     current.total_remaining += Number(item?.remaining ?? 0);
  //     current.cards_count += 1;

  //     map.set(key, current);
  //   });

  //   return Array.from(map.values());
  // }, [allItems]);

  // const topGroupsByRemaining = useMemo(() => {
  //   return [...groupedByCardGroup]
  //     .sort(
  //       (a, b) =>
  //         Number(b?.total_remaining ?? 0) - Number(a?.total_remaining ?? 0)
  //     )
  //     .slice(0, 10);
  // }, [groupedByCardGroup]);

  // const expiryDistributionData = useMemo(() => {
  //   const expiredCount = allItems.filter((item) => Boolean(item?.is_expired)).length;
  //   const activeCount = allItems.length - expiredCount;

  //   return [
  //     { status: "Expired", count: expiredCount },
  //     { status: "Active", count: activeCount },
  //   ];
  // }, [allItems]);

  // const tiles = useMemo(() => {
  //   const currentPageCards = allItems.length;
  //   const matchingCards = Number(data?.total_results ?? 0);
  //   const totalRemainingValue = Number(data?.total_remaining_value ?? 0);

  //   const totalIssuedCurrentPage = allItems.reduce(
  //     (sum, item) => sum + Number(item?.coins ?? 0),
  //     0
  //   );

  //   const totalSpentCurrentPage = allItems.reduce(
  //     (sum, item) => sum + Number(item?.spent ?? 0),
  //     0
  //   );

  //   const expiredCards = allItems.filter((item) => Boolean(item?.is_expired)).length;
  //   const activeCards = currentPageCards - expiredCards;
  //   const distinctGroups = new Set(
  //     allItems.map((item) => item?.card_group || "Unknown")
  //   ).size;

  //   const utilizationRate =
  //     totalIssuedCurrentPage > 0
  //       ? (totalSpentCurrentPage / totalIssuedCurrentPage) * 100
  //       : 0;

  //   return [
  //     {
  //       key: "matching-cards",
  //       icon: "🪪",
  //       label: "Matching cards",
  //       value: formatNumber(matchingCards),
  //       sub: `${formatNumber(currentPageCards)} shown on this page`,
  //     },
  //     {
  //       key: "total-remaining-value",
  //       icon: "🏦",
  //       label: "Total remaining value",
  //       value: `${formatNumber(totalRemainingValue)} Coins`,
  //     },
  //     {
  //       key: "issued-value-current-page",
  //       icon: "💰",
  //       label: "Issued value",
  //       value: `${formatNumber(totalIssuedCurrentPage)} Coins`,
  //       sub: "Based on current page",
  //     },
  //     {
  //       key: "spent-current-page",
  //       icon: "💸",
  //       label: "Spent value",
  //       value: `${formatNumber(totalSpentCurrentPage)} Coins`,
  //       sub: "Based on current page",
  //     },
  //     {
  //       key: "expired-cards",
  //       icon: "⛔",
  //       label: "Expired cards",
  //       value: formatNumber(expiredCards),
  //       sub:
  //         currentPageCards > 0
  //           ? `${((expiredCards / currentPageCards) * 100).toFixed(2)}% of current page`
  //           : "0.00% of current page",
  //     },
  //     {
  //       key: "active-cards",
  //       icon: "✅",
  //       label: "Active cards",
  //       value: formatNumber(activeCards),
  //       sub:
  //         currentPageCards > 0
  //           ? `${((activeCards / currentPageCards) * 100).toFixed(2)}% of current page`
  //           : "0.00% of current page",
  //     },
  //     {
  //       key: "distinct-groups",
  //       icon: "🎟️",
  //       label: "Card groups",
  //       value: formatNumber(distinctGroups),
  //       sub: "Groups on current page",
  //     },
  //     {
  //       key: "utilization-rate",
  //       icon: "📊",
  //       label: "Utilization rate",
  //       value: `${utilizationRate.toFixed(2)}%`,
  //       sub: "Spent / issued on current page",
  //     },
  //   ];
  // }, [allItems, data]);
const tiles = useMemo(() => {
  const matchingCards = Number(data?.total_results ?? 0);
  const totalRemainingValue = Number(data?.total_remaining_value ?? 0);

  return [
    {
      key: "matching-cards",
      icon: "🪪",
      label: "Matching cards",
      value: formatNumber(matchingCards),
    },
    {
      key: "total-remaining-value",
      icon: "🏦",
      label: "Total remaining value",
      value: `${formatNumber(totalRemainingValue)} Coins`,
    },
  ];
}, [data, formatNumber]);
const totalSnapshotChartData = useMemo(() => {
  return [
    {
      label: "Matching Cards",
      value: Number(data?.total_results ?? 0),
    },
    {
      label: "Remaining Value",
      value: Number(data?.total_remaining_value ?? 0),
    },
  ];
}, [data]);

const totalSnapshotScaledChartData = useMemo(() => {
  const rawItems = [
    {
      label: "Matching Cards",
      rawValue: Number(data?.total_results ?? 0),
    },
    {
      label: "Remaining Value",
      rawValue: Number(data?.total_remaining_value ?? 0),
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
      limit: String(DEFAULT_FETCH_LIMIT),
    };
    setDraftFilters(empty);
    setAppliedFilters(null);
    setCurrentPage(0);
  };

  const isInitialLoading = isLoading && !data;
  const hasData = hasApplied && !isLoading && !error && (allItems.length > 0 || isFetching);
  const shouldShowIntro = !hasApplied;

  return (
    <>
      <FilterRepots
        exportConfig={{
          ...exportConfig,
          fileName: "gift-cards-remaining-balance",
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

     {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
  <ReportHorizontalBarChartCard
    data={{ items: totalSnapshotChartData }}
    title="Remaining Balance Snapshot"
    metric="value"
    labelKey="label"
    height={320}
  />
  
    <ReportHorizontalBarChartCard
      data={{ items: totalSnapshotScaledChartData }}
      title="Remaining Balance Snapshot (Relative Scale)"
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
          <ApplyMessage message="Apply filters to load the gift cards remaining balance report." />
        ) : (
          <div className="w-full">
                <StatusHandler
                refetch={refetch}
                isLoading={isInitialLoading}
                error={error}
                isEmpty={!isInitialLoading && !error && allItems.length === 0}
                loadingMessage="Loading remaining balance report"
                errorMessage="Failed to load remaining balance report"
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
            </StatusHandler>

          </div>
        )}
      </div>
    </>
  );
}

export default GiftCardsRemainingBalance;