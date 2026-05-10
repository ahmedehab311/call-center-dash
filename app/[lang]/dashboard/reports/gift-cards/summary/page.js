"use client";
import { useMemo, useState, useEffect } from "react";
import { useSortedColumn } from "../../hooks/useSortedColumn";
import { colLabel } from "../../components/utils/reportColumns";
import TableCard from "@/app/[lang]/components/BaseTable/table";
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

function GiftCardsSummary() {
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
  const fetchLimit = DEFAULT_FETCH_LIMIT;

  const endpoint = "/gift-cards/summary";

  const appliedPageSize = Number(appliedFilters?.limit) || DEFAULT_FETCH_LIMIT;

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
    itemsKey: "card_groups",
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
        key: "card_group",
        label: colLabel("Card Group", "card_group", sortedBy),
        render: (row) => row.card_group || "-",
      },
      {
        key: "total_cards",
        label: colLabel("Total Cards", "total_cards", sortedBy),
        center: true,
        render: (row) => formatNumber(row.total_cards ?? 0),
      },
      {
        key: "total_coins_issued",
        label: colLabel("Issued Value", "total_coins_issued", sortedBy),
        center: true,
        render: (row) => `${formatNumber(row.total_coins_issued)} Coins`,
      },
      {
        key: "total_spent",
        label: colLabel("Spent", "total_spent", sortedBy),
        center: true,
        render: (row) => `${formatNumber(row.total_spent)} Coins`,
      },
      {
        key: "remaining_balance",
        label: colLabel("Remaining", "remaining_balance", sortedBy),
        center: true,
        render: (row) => `${formatNumber(row.remaining_balance)} Coins`,
      },
      {
        key: "utilization_rate",
        label: colLabel("Utilization", "utilization_rate", sortedBy),
        center: true,
        render: (row) => formatPercent(row.utilization_rate),
      },
      {
        key: "used_cards",
        label: colLabel("Used Cards", "used_cards", sortedBy),
        center: true,
        render: (row) => formatNumber(row.used_cards ?? 0),
      },
      {
        key: "unused_cards",
        label: colLabel("Unused Cards", "unused_cards", sortedBy),
        center: true,
        render: (row) => formatNumber(row.unused_cards ?? 0),
      },
      {
        key: "used_percentage",
        label: colLabel("Used %", "used_percentage", sortedBy),
        center: true,
        render: (row) => formatPercent(row.used_percentage),
      },
    ],
    [sortedBy]
  );

  const visibleColumns = useMemo(
    () => ({
      rank: true,
      card_group: true,
      total_cards: true,
      total_coins_issued: true,
      total_spent: true,
      remaining_balance: true,
      utilization_rate: true,
      used_cards: true,
      unused_cards: true,
      used_percentage: true,
    }),
    []
  );

  const tiles = useMemo(() => {
    const totalCardsIssued = Number(data?.total_cards_issued ?? 0);
    const totalValueIssued = Number(data?.total_value_issued ?? 0);
    const totalSpentAll = Number(data?.total_spent_all ?? 0);
    const totalRemainingAll = Number(data?.total_remaining_all ?? 0);
    const overallUtilizationRate = Number(data?.overall_utilization_rate ?? 0);
    const totalUsedCards = Number(data?.total_used_cards ?? 0);
    const totalUnusedCards = Number(data?.total_unused_cards ?? 0);
    const totalCardGroups = Number(data?.total_card_groups ?? 0);

    const usedCardsPct =
      totalCardsIssued > 0 ? (totalUsedCards / totalCardsIssued) * 100 : 0;

    const unusedCardsPct =
      totalCardsIssued > 0 ? (totalUnusedCards / totalCardsIssued) * 100 : 0;

    const bestPerformer = data?.best_performer || "-";
    const worstPerformer = data?.worst_performer || "-";

    return [
      {
        key: "total-card-groups",
        icon: "🎟️",
        label: "Card groups",
        value: formatNumber(totalCardGroups),
      },
      {
        key: "used-cards",
        icon: "✅",
        label: "Used cards",
        value: formatNumber(totalUsedCards),
        // sub: `${usedCardsPct.toFixed(2)}% of issued cards`,
      },
      {
        key: "unused-cards",
        icon: "🕘",
        label: "Unused cards",
        value: formatNumber(totalUnusedCards),
        // sub: `${unusedCardsPct.toFixed(2)}% of issued cards`,
      },
      {
        key: "total-cards-issued",
        icon: "🪪",
        label: "Cards issued",
        value: formatNumber(totalCardsIssued),
      },

      {
        key: "utilization-rate",
        icon: "📊",
        label: "Utilization rate",
        value: formatPercent(overallUtilizationRate),
      },

      {
        key: "total-value-issued",
        icon: "💰",
        label: "Value issued",
        value: `${formatNumber(totalValueIssued)} Coins`,
      },
      {
        key: "total-spent",
        icon: "💸",
        label: "Total spent",
        value: `${formatNumber(totalSpentAll)} Coins`,
      },
      {
        key: "total-remaining",
        icon: "🏦",
        label: "Remaining balance",
        value: `${formatNumber(totalRemainingAll)} Coins`,
      },

      {
        key: "best-performer",
        icon: "🏆",
        label: "Best performer",
        value: bestPerformer,
      },
      {
        key: "worst-performer",
        icon: "📉",
        label: "Worst performer",
        value: worstPerformer,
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

  const valueOverviewChartData = useMemo(() => {
    return [
      {
        label: "Value Issued",
        value: Number(data?.total_value_issued ?? 0),
      },
      {
        label: "Total Spent",
        value: Number(data?.total_spent_all ?? 0),
      },
      {
        label: "Remaining Balance",
        value: Number(data?.total_remaining_all ?? 0),
      },
    ];
  }, [data]);

  const cardsOverviewChartData = useMemo(() => {
    return [
      {
        label: "Cards Issued",
        value: Number(data?.total_cards_issued ?? 0),
      },
      {
        label: "Used Cards",
        value: Number(data?.total_used_cards ?? 0),
      },
      {
        label: "Unused Cards",
        value: Number(data?.total_unused_cards ?? 0),
      },
      {
        label: "Card Groups",
        value: Number(data?.total_card_groups ?? 0),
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
          fileName: "gift-cards-summary",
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
    data={{ items: valueOverviewChartData }}
    title="Value Overview"
    metric="value"
    labelKey="label"
    height={320}
  />

  <ReportHorizontalBarChartCard
    data={{ items: cardsOverviewChartData }}
    title="Cards Overview"
    metric="value"
    labelKey="label"
    height={320}
  />
</div> */}
        </>
      )}

      <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>
        {shouldShowIntro ? (
          <ApplyMessage message="Apply filters to load the gift cards summary report." />
        ) : (
          <div className="w-full">
            <StatusHandler
              refetch={refetch}
              isLoading={isInitialLoading}
              error={error}
              isEmpty={!isInitialLoading && !error && allItems.length === 0}
              loadingMessage="Loading gift cards summary report"
              errorMessage="Failed to load gift cards summary report"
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

export default GiftCardsSummary;