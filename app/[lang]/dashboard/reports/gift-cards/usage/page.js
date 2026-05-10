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
import { TablePageSizeSelect } from "../../components/tablePageSizeSelect";
import ReportKpiRow, { formatNumber } from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import ApplyMessage from "../../components/applyMessage";
import { Card } from "@/components/ui/card";

import { useAppSettings } from "@/provider/appSettingsProvider";
import { getDefaultReportFilters } from "../../components/utils/reportFilters";

function GiftCardsUsage() {
  const DEFAULT_FETCH_LIMIT = 10;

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
  const endpoint = "/gift-cards/usage";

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
    itemsKey: "breakdown",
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

  const pct = (n) => {
    const x = Number(n ?? 0);
    return `${x.toFixed(2)}%`;
  };

  const columns = useMemo(
    () => [

      {
        key: "card_group",
        label: colLabel("Card Group", "card_group", sortedBy),
        render: (row) => row.card_group || "-",
      },
      {
        key: "card_count",
        label: colLabel("Cards", "card_count", sortedBy),
        center: true,
        render: (row) => formatNumber(row.card_count ?? 0),
        exportValue: (row) => Number(row.card_count ?? 0),
      },
      {
        key: "total_issued",
        label: colLabel("Issued Value", "total_issued", sortedBy),
        center: true,
        render: (row) => `${formatNumber(row.total_issued)} Coins`,
        exportValue: (row) => Number(row.total_issued ?? 0),
      },
      {
        key: "total_spent",
        label: colLabel("Spent", "total_spent", sortedBy),
        center: true,
        render: (row) => `${formatNumber(row.total_spent)} Coins`,
        exportValue: (row) => Number(row.total_spent ?? 0),
      },
      {
        key: "total_remaining",
        label: colLabel("Remaining", "total_remaining", sortedBy),
        center: true,
        render: (row) => `${formatNumber(row.total_remaining)} Coins`,
        exportValue: (row) => Number(row.total_remaining ?? 0),
      },
      {
        key: "usage_percentage",
        label: colLabel("Usage %", "usage_percentage", sortedBy),
        center: true,
        render: (row) => formatPercent(Number(row.usage_percentage ?? 0)),
        exportValue: (row) => Number(row.usage_percentage ?? 0),
      },
    ],
    [sortedBy]
  );

  const visibleColumns = useMemo(
    () => ({

      card_group: true,
      card_count: true,
      total_issued: true,
      total_spent: true,
      total_remaining: true,
      usage_percentage: true,
    }),
    []
  );

  const tiles = useMemo(() => {
    const grandTotalIssued = Number(data?.grand_total_issued ?? 0);
    const grandTotalSpent = Number(data?.grand_total_spent ?? 0);
    const grandTotalRemaining = Number(data?.grand_total_remaining ?? 0);
    const overallUsagePercentage = Number(data?.overall_usage_percentage ?? 0);
    const totalCards = Number(data?.total_cards ?? 0);
    const totalGroups = Number(data?.total_results ?? 0);



    return [
      // {
      //   key: "total-groups",
      //   icon: "🎟️",
      //   label: "Card groups",
      //   value: formatNumber(totalGroups),
      // },
      {
        key: "total-cards",
        icon: "🪪",
        label: "Total cards",
        value: formatNumber(totalCards),
      },
      {
        key: "grand-total-issued",
        icon: "💰",
        label: "Issued value",
        value: `${formatNumber(grandTotalIssued)} Coins`,
      },
      {
        key: "grand-total-spent",
        icon: "💸",
        label: "Total spent",
        value: `${formatNumber(grandTotalSpent)} Coins`,
      },
      {
        key: "grand-total-remaining",
        icon: "🏦",
        label: "Remaining balance",
        value: `${formatNumber(grandTotalRemaining)} Coins`,
      },
      {
        key: "overall-usage",
        icon: "📊",
        label: "Overall usage",
        value: formatPercent(overallUsagePercentage),
      },


    ];
  }, [data, formatNumber, formatPercent]);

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

  const usageValueOverviewChartData = useMemo(() => {
    return [
      {
        label: "Issued Value",
        value: Number(data?.grand_total_issued ?? 0),
      },
      {
        label: "Total Spent",
        value: Number(data?.grand_total_spent ?? 0),
      },
      {
        label: "Remaining Balance",
        value: Number(data?.grand_total_remaining ?? 0),
      },
    ];
  }, [data]);

  const usageSummaryChartData = useMemo(() => {
    return [
      {
        label: "Card Groups",
        value: Number(data?.total_results ?? 0),
      },
      {
        label: "Total Cards",
        value: Number(data?.total_cards ?? 0),
      },
      {
        label: "Overall Usage %",
        value: Number(data?.overall_usage_percentage ?? 0),
      },
    ];
  }, [data]);

  const isInitialLoading = isLoading && !data;
  const hasData = hasApplied && !isLoading && !error && (allItems.length > 0 || isFetching);
  const shouldShowIntro = !hasApplied;

  return (
    <>
      <FilterRepots
        exportConfig={{
          ...exportConfig,
          fileName: "gift-cards-usage",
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

          {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
  <ReportHorizontalBarChartCard
    data={{ items: usageValueOverviewChartData }}
    title="Usage Value Overview"
    metric="value"
    labelKey="label"
    height={320}
  />

  <ReportHorizontalBarChartCard
    data={{ items: usageSummaryChartData }}
    title="Usage Summary"
    metric="value"
    labelKey="label"
    height={320}
  />
</div> */}
        </>
      )}

      <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>
        {shouldShowIntro ? (
          <ApplyMessage message="Apply filters to load the gift cards usage report." />
        ) : (
          <div className="w-full">
            <StatusHandler
              refetch={refetch}
              isLoading={isInitialLoading}
              error={error}
              isEmpty={!isInitialLoading && !error && allItems.length === 0}
              loadingMessage="Loading gift cards usage report"
              errorMessage="Failed to load gift cards usage report"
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

export default GiftCardsUsage;