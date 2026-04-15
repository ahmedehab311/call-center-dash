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

function GiftCardsUsage() {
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
  const endpoint = "/gift-cards/usage";
  const appliedPageSize = Number(appliedFilters?.limit) || DEFAULT_FETCH_LIMIT;

  const { data, isLoading, isFetching, error, refetch } = useReportQuery({
    endpoint,
    filters: appliedFilters ?? {},
    enabled: hasApplied,
    useLegacyPagination: false,
    extraParams: {
      page: currentPage + 1,
      page_size: appliedPageSize,
    },
  });

  const allItems = data?.breakdown ?? [];
  const pageCount = Number(data?.total_pages ?? 1);
  const totalCount = Number(data?.total_results ?? 0);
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

  const pct = (n) => {
    const x = Number(n ?? 0);
    return `${x.toFixed(2)}%`;
  };

  const columns = useMemo(
    () => [
     
      {
        key: "card_group",
        label: "Card Group",
        render: (row) => row.card_group || "-",
      },
      {
        key: "card_count",
        label: "Cards",
        center: true,
        render: (row) => Number(row.card_count ?? 0).toLocaleString("en-US"),
        exportValue: (row) => Number(row.card_count ?? 0),
      },
      {
        key: "total_issued",
        label: "Issued Value",
        center: true,
        render: (row) => money(row.total_issued),
        exportValue: (row) => Number(row.total_issued ?? 0),
      },
      {
        key: "total_spent",
        label: "Spent",
        center: true,
        render: (row) => money(row.total_spent),
        exportValue: (row) => Number(row.total_spent ?? 0),
      },
      {
        key: "total_remaining",
        label: "Remaining",
        center: true,
        render: (row) => money(row.total_remaining),
        exportValue: (row) => Number(row.total_remaining ?? 0),
      },
      {
        key: "usage_percentage",
        label: "Usage %",
        center: true,
        render: (row) => pct(Number(row.usage_percentage ?? 0)),
        exportValue: (row) => Number(row.usage_percentage ?? 0),
      },
    ],
    [currentPage, appliedPageSize]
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

    const topUsageGroup = [...allItems].sort(
      (a, b) =>
        Number(b?.usage_percentage ?? 0) - Number(a?.usage_percentage ?? 0)
    )[0];

    const topIssuedGroup = [...allItems].sort(
      (a, b) => Number(b?.total_issued ?? 0) - Number(a?.total_issued ?? 0)
    )[0];

    return [
      {
        key: "total-groups",
        icon: "🎟️",
        label: "Card groups",
        value: formatNumber(totalGroups),
      },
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
        value: `${overallUsagePercentage.toFixed(2)}%`,
      },
      {
        key: "top-usage-group",
        icon: "🚀",
        label: "Top usage group",
        value: topUsageGroup?.card_group || "-",
        sub: topUsageGroup ? pct(topUsageGroup.usage_percentage) : "-",
      },
      {
        key: "top-issued-group",
        icon: "🏆",
        label: "Top issued group",
        value: topIssuedGroup?.card_group || "-",
        sub: topIssuedGroup ? money(topIssuedGroup.total_issued) : "-",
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
    return !areFiltersEqual(draftFilters, appliedFilters);
  }, [draftFilters, appliedFilters]);

  const handleApply = (filtersToApply = draftFilters) => {
    const next = normalizeFilters(filtersToApply);
    setAppliedFilters(next);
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

  const topGroupsByIssued = useMemo(() => {
    return [...allItems]
      .sort(
        (a, b) => Number(b?.total_issued ?? 0) - Number(a?.total_issued ?? 0)
      )
      .slice(0, 10);
  }, [allItems]);

const usageDistributionData = useMemo(() => {
  return [...allItems]
    .sort(
      (a, b) => Number(b?.total_issued ?? 0) - Number(a?.total_issued ?? 0)
    )
    .slice(0, 5);
}, [allItems]);

  const isInitialLoading = isLoading && !data;
  const hasData = hasApplied && !error && allItems.length > 0;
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
        enabledFilters={["date", "restaurant", "area", "branch", "limit"]}
        maxLimit={DEFAULT_FETCH_LIMIT}
      />

      {hasData && (
        <>
          <ReportKpiRow tiles={tiles} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
            <ReportHorizontalBarChartCard
              data={{ items: topGroupsByIssued }}
              title="Top Card Groups by Issued Value"
              metric="total_issued"
              labelKey="card_group"
              height={320}
            />

    <ReportDonutCard
  data={{ items: usageDistributionData }}
  title="Issued Value Distribution (Top 5)"
  metric="total_issued"
  labelKey="card_group"
  height={320}
  valueFormatter={money}
/>
          </div>
        </>
      )}

      <div className="min-h-[260px] flex items-center justify-center">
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
              <TableCard
                columns={columns}
                visibleColumns={visibleColumns}
                currentItems={displayedItems}
                isFetching={isFetching}
              />
            </StatusHandler>
          </div>
        )}
      </div>

      {hasData && (
        <PaginationAllItems
          currentItems={displayedItems}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          pageCount={pageCount}
          isLoading={isFetching}
        />
      )}
    </>
  );
}

export default GiftCardsUsage;