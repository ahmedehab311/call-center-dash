"use client";

import { useMemo, useState, useEffect } from "react";
import FilterRepots from "../../components/reportsFiltersCard";
import StatusHandler from "@/lib/StatusHandler";
import { areFiltersEqual, normalizeFilters } from "../../components/utils/filterUtils";
import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import SummaryRadialCard from "../../components/summaryRadialCard";
import SummaryDataCard from "../../components/summaryDataCard";
import ApplyMessage from "../../components/applyMessage";
import { useAppSettings } from "@/provider/appSettingsProvider";
import { getDefaultReportFilters } from "../../components/utils/reportFilters";

function OrderSalesSummary() {
    const {formatNumber,
        formatMoney,
        formatPercent, businessDayStartTime } = useAppSettings();

    const [draftFilters, setDraftFilters] = useState(() =>
  getDefaultReportFilters(undefined, businessDayStartTime)
);

    const [appliedFilters, setAppliedFilters] = useState(null);
    const [refetchKey, setRefetchKey] = useState(0);

    const hasApplied = appliedFilters !== null;
    const endpoint = "/order-sales/summary";

    const {data, isLoading, error, refetch } = useReportQuery({
        endpoint,
        filters: appliedFilters ?? {},
        enabled: hasApplied,
        refetchKey,
    });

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

    const dynamicSubtitle = useMemo(() => {
        const f = data?.filters_applied ?? appliedFilters ?? {};

        const restaurantId = f?.restaurant_id ?? f?.restaurantId;
        const branchId = f?.branch_id ?? f?.branchId;
        const areaId = f?.area_id ?? f?.areaId;
        const dateFrom = f?.dateFrom || f?.date_from;
        const dateTo = f?.dateTo || f?.date_to;

        const parts = [];

        if (restaurantId) parts.push(`Restaurant #${restaurantId}`);
        if (branchId) parts.push(`Branch #${branchId}`);
        if (areaId) parts.push(`Area #${areaId}`);

        if (dateFrom && dateTo) {
            parts.push(`From ${dateFrom} to ${dateTo}`);
        } else if (dateFrom) {
            parts.push(`From ${dateFrom}`);
        } else if (dateTo) {
            parts.push(`Until ${dateTo}`);
        }

        if (!parts.length) return "Overall sales summary across all available data.";

        return `Filtered sales summary for ${parts.join(" • ")}.`;
    }, [data, appliedFilters]);

    const totalOrders = Number(data?.total_orders ?? 0);
    const totalSales = Number(data?.total_sales ?? 0);
    const averageCheck = Number(data?.average_check ?? 0);

    const showIntro = !hasApplied;
    const hasData = hasApplied && !isLoading && !error;

    return (
        <>
            <FilterRepots
                filters={draftFilters}
                setFilters={setDraftFilters}
                onApply={handleApply}
                onReset={handleReset}
                applyDisabled={!isDirty}
                applyLabel={appliedFilters === null ? "Load" : "Apply"}
                enabledFilters={["date", "restaurant", "area", "branch"]}
                onRefresh={handleRefresh}/>

            {hasData && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-3">
                    <SummaryDataCard
                        dynamicSubtitle={dynamicSubtitle}
                        totalOrders={totalOrders}
                        totalSales={totalSales}
                        averageCheck={averageCheck}
                        money={formatMoney}
                    />
                    <SummaryRadialCard
                        title="Orders"
                        value={formatNumber(totalOrders)}
                        subtitle="Total orders"
                        progress={Math.min(totalOrders, 100)}
                        hint="Order count view"
                    />

                    <SummaryRadialCard
                        title="Average check"
                        value={formatMoney(averageCheck)}
                        subtitle={data?.currency || "EGP"}
                        progress={averageCheck > 0 ? Math.min((averageCheck / 1000) * 100, 100) : 0}
                        hint="Normalized to 1,000"
                    />
                </div>
            )}

            <div className={`flex items-center justify-center ${hasData ? '' : 'min-h-[260px]'}`}>
                {showIntro ? (
                    <ApplyMessage message="Apply filters to load the orders summary report." />
                ) : (
                    <div className="w-full">

                        <StatusHandler
                            refetch={refetch}
                            isLoading={isLoading}
                            error={error}
                            isEmpty={false}
                            loadingMessage="Loading orders summary report"
                            errorMessage="Failed to load orders summary report"
                        >
                            <div />
                        </StatusHandler>

                    </div>
                )}
            </div>
        </>
    );
}

export default OrderSalesSummary;