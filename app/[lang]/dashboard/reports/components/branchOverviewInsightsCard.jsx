import { useMemo } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
function InsightItem({ icon, label, value, subValue, tone = "blue" }) {
    const toneMap = {
        blue: "bg-blue-500/10 border-blue-500/20 text-blue-700",
        green: "bg-emerald-500/10 border-emerald-500/20 text-emerald-700",
        orange: "bg-orange-500/10 border-orange-500/20 text-orange-700",
        purple: "bg-violet-500/10 border-violet-500/20 text-violet-700",
        red: "bg-rose-500/10 border-rose-500/20 text-rose-700",
    };
    function extractNumber(value) {
        if (value == null) return null;

        if (typeof value === "number") {
            return Number.isNaN(value) ? null : value;
        }

        if (typeof value === "string") {
            const cleaned = value
                .replace(/,/g, "")
                .replace(/[^\d+-.]/g, "");

            if (!cleaned || cleaned === "-" || cleaned === "+" || cleaned === "." || cleaned === "-." || cleaned === "+.") {
                return null;
            }

            const parsed = Number(cleaned);
            return Number.isNaN(parsed) ? null : parsed;
        }

        return null;
    }


    const valueNumber = extractNumber(value);
    const subValueNumber = extractNumber(subValue);

    const negativeNumber =
        (valueNumber !== null && valueNumber < 0)
            ? valueNumber
            : (subValueNumber !== null && subValueNumber < 0 ? subValueNumber : null);

    const hasNegative = negativeNumber !== null;

    return (
        <div className="rounded-2xl border p-4">
            <div className="flex items-start gap-3">
                <div
                    className={`h-11 w-11 shrink-0 rounded-xl border flex items-center justify-center text-lg ${hasNegative
                            ? "bg-red-500/10 border-red-500/20 text-red-600"
                            : toneMap[tone]
                        }`}
                >
                    {hasNegative ? <TrendingDown className="w-5 h-5" /> : icon}
                </div>

                <div className="min-w-0 flex-1">
                    <div className="text-sm opacity-70 mb-1" >{label}</div>

                    <div
                        className={`text-base font-semibold break-words ${valueNumber !== null && valueNumber < 0 ? "text-red-600" : ""
                            }`}
                    >
                        {value || "-"}
                    </div>

                    {subValue ? (
                        <div
                            className={`text-sm mt-1 ${subValueNumber !== null && subValueNumber < 0
                                    ? "text-red-600"
                                    : "opacity-70"
                                }`}
                        >
                            {subValue}
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
}

function BranchOverviewInsightsCard({
    comparisonBranches = [],
    growthBranches = [],
    getBranchName,
    money,
    pct,
    topSalesBranch,
    topOrdersBranch,
    topAverageCheckBranch,
    bestGrowthBranch,
    worstGrowthBranch,
}) {
    const biggestShareBranch = useMemo(() => {
        if (!comparisonBranches.length) return null;

        return [...comparisonBranches].sort(
            (a, b) =>
                Number(b?.percentage_of_total ?? 0) -
                Number(a?.percentage_of_total ?? 0)
        )[0];
    }, [comparisonBranches]);

    const strongestOrdersGrowthBranch = useMemo(() => {
        if (!growthBranches.length) return null;

        return [...growthBranches].sort(
            (a, b) =>
                Number(b?.orders_growth_percentage ?? 0) -
                Number(a?.orders_growth_percentage ?? 0)
        )[0];
    }, [growthBranches]);
    const getTrendIcon = (value) => {
        if (value > 0)
            return <TrendingUp className="w-5 h-5 text-emerald-500" />;
        if (value < 0)
            return <TrendingDown className="w-5 h-5 text-red-500" />;
        return null;
    };
    return (
        <div className="rounded-3xl border p-4 h-full">
            <div className="mb-4">
                <h3 className="text-lg font-semibold">Branch insights</h3>
                <p className="text-sm opacity-70">
                    Quick highlights for the strongest, weakest, and most valuable branches.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* <InsightItem
                    icon="🏆"
                    label="Highest sales"
                    value={getBranchName(topSalesBranch)}
                    subValue={topSalesBranch ? money(topSalesBranch?.total_sales ?? 0) : undefined}
                    tone="green"
                /> */}

                <InsightItem
                    icon="🧾"
                    label="Highest orders"
                    value={getBranchName(topOrdersBranch)}
                    subValue={
                        topOrdersBranch
                            ? `${Number(topOrdersBranch?.total_orders ?? 0).toLocaleString("en-US")} orders`
                            : undefined
                    }
                    tone="blue"
                />

                <InsightItem
                    icon="💎"
                    label="Highest average check"
                    value={getBranchName(topAverageCheckBranch)}
                    subValue={
                        topAverageCheckBranch
                            ? money(topAverageCheckBranch?.average_check ?? 0)
                            : undefined
                    }
                    tone="purple"
                />

                <InsightItem
                    icon="🎯"
                    label="Largest sales share"
                    value={getBranchName(biggestShareBranch)}
                    subValue={
                        biggestShareBranch
                            ? pct(biggestShareBranch?.percentage_of_total ?? 0)
                            : undefined
                    }
                    tone="orange"
                />

                <InsightItem
                    // icon="📈"
                    icon={getTrendIcon(bestGrowthBranch?.sales_growth_percentage)}
                    label="Best sales growth"
                    value={getBranchName(bestGrowthBranch)}
                    subValue={
                        bestGrowthBranch
                            ? pct(bestGrowthBranch?.sales_growth_percentage ?? 0)
                            : undefined
                    }
                    tone="green"
                />

                <InsightItem
                    // icon="📉"
                    icon={getTrendIcon(worstGrowthBranch?.sales_growth_percentage)}
                    label="Weakest sales growth"
                    value={getBranchName(worstGrowthBranch)}
                    subValue={
                        worstGrowthBranch
                            ? pct(worstGrowthBranch?.sales_growth_percentage ?? 0)
                            : undefined
                    }
                    tone="red"
                />

                <InsightItem
                    // icon="🚀"
                    icon={getTrendIcon(strongestOrdersGrowthBranch?.orders_growth_percentage)}
                    label="Strongest orders growth"
                    value={getBranchName(strongestOrdersGrowthBranch)}
                    subValue={
                        strongestOrdersGrowthBranch
                            ? pct(strongestOrdersGrowthBranch?.orders_growth_percentage ?? 0)
                            : undefined
                    }
                    tone="blue"
                />
            </div>
        </div>
    );
}

export default BranchOverviewInsightsCard;