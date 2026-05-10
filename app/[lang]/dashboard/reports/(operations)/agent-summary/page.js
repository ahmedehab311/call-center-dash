
"use client";
import React, { useEffect, useMemo, useState } from "react";
import FilterRepots from "../../components/reportsFiltersCard";
import TableCard from "@/app/[lang]/components/BaseTable/table"
import PaginationAllItems from "@/app/[lang]/components/Pagination"
import StatusHandler from "@/lib/StatusHandler"
import { areFiltersEqual, normalizeFilters } from "../../components/utils/filterUtils";
import ReportKpiRow from "../../components/reportStatsCard";
import ApplyMessage from "../../components/applyMessage";
import { buildExportFromColumns } from "../../components/tableExportUtils";
import ReportGroupedBarChartCard from "../../components/reportGroupedBarChartCard";
import ReportVerticalBarChartCard from "../../components/reportVerticalBarChartCard";
import { Card } from "@/components/ui/card";
import { useServerPagination } from "../../hooks/useServerPagination";
import { TablePageSizeSelect } from "../../components/tablePageSizeSelect";
import { useSortedColumn } from "../../hooks/useSortedColumn";
import { colLabel } from "../../components/utils/reportColumns";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import { useAppSettings } from "@/provider/appSettingsProvider";
import { getDefaultReportFilters } from "../../components/utils/reportFilters";

function AgentsSummaryReport() {
    const { formatNumber,
        formatMoney,
        formatPercent, businessDayStartTime } = useAppSettings();
    const [draftFilters, setDraftFilters] = useState(() =>
        getDefaultReportFilters(undefined, businessDayStartTime)
    );


    const [appliedFilters, setAppliedFilters] = useState(null);
    const [refetchKey, setRefetchKey] = useState(0);
    const [pageSize, setPageSize] = useState(10);

    const hasApplied = appliedFilters !== null;
    const endpoint = "/agent-reports/summary";

    const { data, items, pageCount, currentPage, setCurrentPage, isLoading, isFetching, error, refetch } = useServerPagination({
        endpoint,
        appliedFilters,
        hasApplied,
        refetchKey,
        pageSize,
        itemsKey: "agents",
    });
    const { data: chartData } = useReportQuery({
        endpoint,
        filters: appliedFilters ?? {},
        enabled: hasApplied,
        extraParams: {
            page: 1,
            page_size: 10,
        },
        refetchKey,
    });
    const chartAgents = chartData?.agents ?? [];
    const displayCount = Math.min(chartAgents?.length, 5);
    const allItems = items;
    const totalCount = Number(data?.total_agents ?? allItems.length);

    useEffect(() => {
        if (currentPage > pageCount - 1) setCurrentPage(0);
    }, [pageCount, currentPage]);



    const score = (n) => Number(n ?? 0).toFixed(1);
    const sortedBy = useSortedColumn(data);
    const columns = useMemo(() => {
        return [
            {
                key: "agent_name",
                label: colLabel("Agent", "agent_name", sortedBy),
                render: (row) => row.agent_name || "-",
                exportValue: (row) => row.agent_name || "",
            },
            {
                key: "orders_created",
                label: colLabel("Orders Created", "orders_created", sortedBy),
                center: true,
                render: (row) => formatNumber(row.orders_created),
                exportValue: (row) => Number(row.orders_created ?? 0),
            },
            {
                key: "orders_created_percentage",
                label: colLabel("Created %", "orders_created_percentage", sortedBy),
                center: true,
                render: (row) => formatPercent(row.orders_created_percentage),
                exportValue: (row) => Number(row.orders_created_percentage ?? 0),
            },
            {
                key: "orders_updated",
                label: colLabel("Orders Updated", "orders_updated", sortedBy),
                center: true,
                render: (row) => formatNumber(row.orders_updated),
                exportValue: (row) => Number(row.orders_updated ?? 0),
            },
            {
                key: "orders_updated_percentage",
                label: colLabel("Updated %", "orders_updated_percentage", sortedBy),
                center: true,
                render: (row) => formatPercent(row.orders_updated_percentage),
                exportValue: (row) => Number(row.orders_updated_percentage ?? 0),
            },
            {
                key: "total_orders_involved",
                label: colLabel("Total Involved", "total_orders_involved", sortedBy),
                center: true,
                render: (row) => formatNumber(row.total_orders_involved),
                exportValue: (row) => Number(row.total_orders_involved ?? 0),
            },
            {
                key: "performance_score",
                label: colLabel("Performance Score", "performance_score", sortedBy),
                center: true,
                render: (row) => score(row.performance_score),
                exportValue: (row) => Number(row.performance_score ?? 0),
            },
        ];
    }, [sortedBy]);

    const visibleColumns = useMemo(
        () => ({
            agent_name: true,
            orders_created: true,
            orders_created_percentage: true,
            orders_updated: true,
            orders_updated_percentage: true,
            total_orders_involved: true,
            performance_score: true,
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

    const sortedByCreated = useMemo(() => {
        return [...allItems].sort(
            (a, b) => Number(b?.orders_created ?? 0) - Number(a?.orders_created ?? 0)
        );
    }, [allItems]);

    const sortedByScore = useMemo(() => {
        return [...allItems].sort(
            (a, b) => Number(b?.performance_score ?? 0) - Number(a?.performance_score ?? 0)
        );
    }, [allItems]);

    const topCreatedAgent = sortedByCreated[0] ?? null;
    const topScoreAgent = sortedByScore[0] ?? null;
    const lowestScoreAgent = sortedByScore.length
        ? sortedByScore[sortedByScore.length - 1]
        : null;

    const topAgentShare =
        Number(data?.grand_total_orders ?? 0) > 0
            ? (Number(topScoreAgent?.total_orders_involved ?? 0) /
                Number(data?.grand_total_orders ?? 0)) *
            100
            : 0;

    const agentNamesData = useMemo(() => {
        return chartAgents?.slice(0, 5).map((item) => ({
            ...item,
            label: item?.agent_name || "-",
        }));
    }, [chartAgents]);

    const scoreChartData = useMemo(() => {
        return [...chartAgents]
            .slice(0, 5)
            .map((item) => ({
                ...item,
                label: item?.agent_name || "-",
            }));
    }, [chartAgents]);

    const tiles = useMemo(() => {
        return [
            {
                key: "total-agents",
                icon: "🧑",
                label: "Total agents",
                value: formatNumber(data?.total_agents ?? 0),
            },
            {
                key: "orders-created-all",
                icon: "🆕",
                label: "Orders created",
                value: formatNumber(data?.total_orders_created_all ?? 0),
            },
            {
                key: "orders-updated-all",
                icon: "🔄",
                label: "Orders updated",
                value: formatNumber(data?.total_orders_updated_all ?? 0),
            },
            {
                key: "grand-total-orders",
                icon: "📦",
                label: "Grand total orders",
                value: formatNumber(data?.grand_total_orders ?? 0),
            },
            {
                key: "best-performer",
                icon: "🏆",
                label: "Best performer",
                value: data?.best_performer || topScoreAgent?.agent_name || "-",
                sub: topScoreAgent ? `Score: ${score(topScoreAgent.performance_score)}` : undefined,
            },
            {
                key: "worst-performer",
                icon: "📉",
                label: "Worst performer",
                value: data?.worst_performer || lowestScoreAgent?.agent_name || "-",
                sub: lowestScoreAgent ? `Score: ${score(lowestScoreAgent.performance_score)}` : undefined,
            },
            {
                key: "top-created-agent",
                icon: "⭐",
                label: "Most created orders",
                value: topCreatedAgent?.agent_name || "-",
                sub: `Created: ${formatNumber(topCreatedAgent?.orders_created ?? 0)}`,
            },
        ];
    }, [
        data,
        topScoreAgent,
        lowestScoreAgent,
        topAgentShare,
        topCreatedAgent,
    ]);

    const hasData = hasApplied && !isLoading && !error && (allItems.length > 0 || isFetching);
    const showIntro = !hasApplied;

    return (
        <>
            <FilterRepots
                exportConfig={{
                    ...exportConfig,
                    fileName: "agents-summary-report",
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

                onRefresh={handleRefresh} />

            {hasData && (
                <>
                    <ReportKpiRow tiles={tiles} />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
                        <ReportGroupedBarChartCard
                            data={{ items: agentNamesData }}
                            title="Top 5: Created vs Updated by agent"
                            metricA="orders_created"
                            metricB="orders_updated"
                            metricALabel="Orders Created"
                            metricBLabel="Orders Updated"
                            getLabel={(row) => row?.agent_name || "-"}
                            footer="* Comparing activity for the top 5 agents"
                            height={320}
                        />

                        <ReportVerticalBarChartCard
                            data={{ items: scoreChartData }}
                            title={`Top ${displayCount}: Performance score by agent`}
                            metric="performance_score"
                            getLabel={(row) => row?.agent_name || "-"}
                            valueLabel="Performance Score"
                            footer={`* Top ${displayCount} agents by performance score`}
                            height={320}
                        />
                    </div>
                </>
            )}

            <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>
                {showIntro ? (
                    <ApplyMessage message="Apply filters to load the agent summary report." />
                ) : (
                    <StatusHandler
                        refetch={refetch}
                        isLoading={isLoading}
                        error={error}
                        isEmpty={!isLoading && !error && allItems.length === 0}
                        loadingMessage="Loading agent summary report"
                        errorMessage="Failed to load agent summary report"
                    >
                        <div className="w-full">
                            <Card>
                                <TableCard
                                    columns={columns}
                                    visibleColumns={visibleColumns}
                                    currentItems={allItems}
                                    isFetching={isFetching}
                                    headerActions={
                                        <TablePageSizeSelect
                                            value={pageSize}
                                            onChange={(val) => { setPageSize(val); setCurrentPage(0); }}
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

export default AgentsSummaryReport;