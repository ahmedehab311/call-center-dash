"use client";
import { useMemo, useState, useEffect } from "react";
import StatusHandler from "@/lib/StatusHandler";
import FilterRepots from "../../components/reportsFiltersCard";
import { areFiltersEqual, normalizeFilters } from "../../components/utils/filterUtils";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import ReportKpiRow, { formatNumber } from "../../components/reportStatsCard";
import ReportHorizontalBarChartCard from "../../components/reportBarChartCard";
import ReportDonutCard from "../../components/donutChart";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import ApplyMessage from "../../components/applyMessage";
import { useAppSettings } from "@/provider/appSettingsProvider";
import { getDefaultReportFilters } from "../../components/utils/reportFilters";

function GiftCardsOverview() {
  const DEFAULT_FETCH_LIMIT = 10;
  const {formatNumber,
    formatMoney,formatPercent,  businessDayStartTime } = useAppSettings();
  const [draftFilters, setDraftFilters] = useState(() =>
  getDefaultReportFilters(undefined, businessDayStartTime)
);

  const [appliedFilters, setAppliedFilters] = useState(null);
  const [refetchKey, setRefetchKey] = useState(0);

  const hasApplied = appliedFilters !== null;
  const endpoint = "/gift-cards/overview";

  const {data, isLoading, error, refetch } = useReportQuery({
    endpoint,
    filters: appliedFilters ?? {},
    enabled: hasApplied,
    useLegacyPagination: false,
    refetchKey,
  });

  const summary = data?.summary ?? {};
  const remainingBalance = data?.remaining_balance ?? {};
  const usage = data?.usage ?? {};
  const expiring = data?.expiring ?? {};

  const money = (value) => {
    const x = Number(value ?? 0);
    return `${x.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} Coins`;
  };

  const percent = (value) => {
    const x = Number(value ?? 0);
    return `${x.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}%`;
  };

  const topTiles = useMemo(() => {
    return [
      {
        key: "total-card-groups",
        icon: "🗂️",
        label: "Total card groups",
        value: formatNumber(summary?.total_card_groups ?? 0),
      },
      {
        key: "total-cards-issued",
        icon: "🪪",
        label: "Total cards issued",
        value: formatNumber(summary?.total_cards_issued ?? 0),
      },
      // {
      //   key: "total-value-issued",
      //   icon: "💰",
      //   label: "Total value issued",
      //   value: money(summary?.total_value_issued ?? 0),
      // },
      {
        key: "total-spent-all",
        icon: "💸",
        label: "Total spent",
        value: money(summary?.total_spent_all ?? 0),
      },
      // {
      //   key: "total-remaining-all",
      //   icon: "🏦",
      //   label: "Total remaining",
      //   value: money(summary?.total_remaining_all ?? 0),
      // },
      {
        key: "overall-utilization-rate",
        icon: "📊",
        label: "Overall utilization",
        value: formatPercent(summary?.overall_utilization_rate ?? 0),
      },
      {
        key: "total-used-cards",
        icon: "✅",
        label: "Used cards",
        value: formatNumber(summary?.total_used_cards ?? 0),
      },
      {
        key: "total-unused-cards",
        icon: "📭",
        label: "Unused cards",
        value: formatNumber(summary?.total_unused_cards ?? 0),
      },
      {
        key: "best-performer",
        icon: "🏆",
        label: "Best performer",
        value: summary?.best_performer || "-",
      },
      {
        key: "worst-performer",
        icon: "📉",
        label: "Worst performer",
        value: summary?.worst_performer || "-",
      },
      // {
      //   key: "summary-total-results",
      //   icon: "📦",
      //   label: "Summary total results",
      //   value: formatNumber(summary?.total_results ?? 0),
      // },
    ];
  }, [summary]);

  const bottomTiles = useMemo(() => {
    return [
      {
        key: "remaining-total-cards",
        icon: "🪙",
        label: "Remaining balance cards",
        value: formatNumber(remainingBalance?.total_cards ?? 0),
      },
      {
        key: "remaining-total-value",
        icon: "🏦",
        label: "Remaining balance value",
        value: money(remainingBalance?.total_remaining_value ?? 0),
      },
      // {
      //   key: "remaining-total-results",
      //   icon: "📄",
      //   label: "Remaining balance results",
      //   value: formatNumber(remainingBalance?.total_results ?? 0),
      // },
      {
        key: "usage-grand-total-issued",
        icon: "💵",
        label: "Grand total issued",
        value: `${formatNumber(usage?.grand_total_issued ?? 0)} Coins`,
      },
      // {
      //   key: "usage-grand-total-spent",
      //   icon: "💳",
      //   label: "Grand total spent",
      //   value: money(usage?.grand_total_spent ?? 0),
      // },
      // {
      //   key: "usage-grand-total-remaining",
      //   icon: "💼",
      //   label: "Grand total remaining",
      //   value: money(usage?.grand_total_remaining ?? 0),
      // },
      // {
      //   key: "usage-overall-percentage",
      //   icon: "📈",
      //   label: "Overall usage percentage",
      //   value: percent(usage?.overall_usage_percentage ?? 0),
      // },
      {
        key: "usage-total-cards",
        icon: "🧾",
        label: "Usage total cards",
        value: formatNumber(usage?.total_cards ?? 0),
      },
      {
        key: "expiring-soon",
        icon: "⏳",
        label: "Expiring soon",
        value: formatNumber(expiring?.total_expiring_soon ?? 0),
      },
      {
        key: "expired-total",
        icon: "⛔",
        label: "Expired cards",
        value: formatNumber(expiring?.total_expired ?? 0),
      },
      {
        key: "active-total",
        icon: "🟢",
        label: "Active cards",
        value: formatNumber(expiring?.total_active ?? 0),
      },
      // {
      //   key: "expiring-total-remaining",
      //   icon: "💎",
      //   label: "Expiring remaining value",
      //   value: money(expiring?.total_remaining_value ?? 0),
      // },
      // {
      //   key: "expiring-total-results",
      //   icon: "📚",
      //   label: "Expiring total results",
      //   value: formatNumber(expiring?.total_results ?? 0),
      //   sub:
      //     Number(expiring?.days_threshold ?? 0) > 0
      //       ? `Within ${formatNumber(expiring?.days_threshold ?? 0)} days`
      //       : undefined,
      // },
    ];
  }, [remainingBalance, usage, expiring, formatNumber, formatPercent]);

  const statusChartData = useMemo(() => {
    return [
      {
        label: "Remaining balance value",
        value: Number(remainingBalance?.total_remaining_value ?? 0),
      },
      {
        label: "Grand total issued",
        value: Number(usage?.grand_total_issued ?? 0),
      },
      // {
      //   label: "Grand total remaining",
      //   value: Number(usage?.grand_total_remaining ?? 0),
      // },
      // {
      //   label: "Expiring remaining value",
      //   value: Number(expiring?.total_remaining_value ?? 0),
      // },
    ].filter((item) => Number(item.value ?? 0) > 0);
  }, [remainingBalance, usage, expiring]);

  const valueFlowChartData = useMemo(() => {
    return [
      {
        label: "Issued",
        rawValue: Number(usage?.grand_total_issued ?? 0),
      },
      // {
      //   label: "Spent",
      //   rawValue: Number(usage?.grand_total_spent ?? 0),
      // },
      {
        label: "Remaining",
        rawValue: Number(usage?.grand_total_remaining ?? 0),
      },
    ].filter((item) => Number(item.rawValue ?? 0) > 0);
  }, [usage]);

  const isDirty = useMemo(() => {
    if (appliedFilters === null) return true;
    return !areFiltersEqual(draftFilters, appliedFilters);
  }, [draftFilters, appliedFilters]);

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

  const hasData =
    hasApplied &&
    !isLoading &&
    !error &&
    (
      Number(summary?.total_card_groups ?? 0) > 0 ||
      Number(summary?.total_cards_issued ?? 0) > 0 ||
      Number(remainingBalance?.total_results ?? 0) > 0 ||
      Number(usage?.total_cards ?? 0) > 0 ||
      Number(expiring?.total_results ?? 0) > 0
    );

  const shouldShowIntro = !hasApplied;

  return (
    <>
      <FilterRepots
        filters={draftFilters}
        setFilters={setDraftFilters}
        onApply={handleApply}
        onReset={handleReset}
        applyDisabled={!isDirty}
        enabledFilters={["date", "restaurant", "area", "branch"]}
                onRefresh={handleRefresh}/>

      {hasData && <ReportKpiRow tiles={topTiles} />}

      <div className="min-h-[260px] flex items-center justify-center">
        {shouldShowIntro ? (
          <ApplyMessage message="Apply filters to load the gift cards overview report." />
        ) : (
          <div className="w-full">
            <StatusHandler
              refetch={refetch}
              isLoading={isLoading}
              error={error}
              isEmpty={!hasData}
              loadingMessage="Loading gift cards overview report"
              errorMessage="Failed to load gift cards overview report"
            >
              <div>
                {hasData && (
                  <>
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-3">
                      <ReportHorizontalBarChartCard
                        data={{ items: statusChartData }}
                        title="Remaining value comparison"
                        metric="value"
                        getLabel={(row) => row.label}
                        valueLabel="Coins"
                        height={320}
                        valueFormatter={(value) =>
                          formatNumber(value ?? 0)
                        }
                      />

                      <ReportHorizontalBarChartCard
                        data={{ items: valueFlowChartData }}
                        title="Issued vs spent vs remaining"
                        metric="rawValue"
                        getLabel={(row) => row.label}
                        valueLabel="Coins"
                        height={320}
                        valueFormatter={(value) =>
                          formatNumber(value ?? 0)
                        }
                      />
                    </div>

                    <ReportKpiRow tiles={bottomTiles} />
                  </>
                )}
              </div>
            </StatusHandler>
          </div>
        )}
      </div>
    </>
  );
}
export default GiftCardsOverview;