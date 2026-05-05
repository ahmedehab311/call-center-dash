import { Card } from "@/components/ui/card";
import { formatNumber } from "./reportStatsCard";

export default function BranchInsightsCard({
    topSalesBranch,
    topOrdersBranch,
    topCustomersBranch,
    totalCustomersAll,
    totalOrdersAll,
    totalBranches,
    worstSalesBranch,
    money,
    getBranchName,
}) {
    const insights = [
        {
            key: "total-branches",
            title: "Total branches",
            icon: "🏢",
            name: "-",
            value: totalBranches ? formatNumber(totalBranches) : "-",
        },
        {
            key: "top-sales",
            title: "Top sales branch",
            icon: "💰",
            name: topSalesBranch ? getBranchName(topSalesBranch) : "-",
            value: topSalesBranch ? money(topSalesBranch.total_sales) : "-",
            // sub: topSalesBranch
            //     ? `${Number(topSalesBranch?.sales_percentage ?? 0).toFixed(2)}% of total sales`
            //     : undefined,
        },
        {
            key: "total-orders",
            title: "Total orders",
            icon: "🧾",
            name: topOrdersBranch ? getBranchName(topOrdersBranch) : "-",
            value: totalOrdersAll ? formatNumber(totalOrdersAll) : "-", 
            // sub: topOrdersBranch
            //     ? `Top branch has ${formatNumber(topOrdersBranch.total_orders)} orders`
            //     : undefined,
        },
        // {
        //     key: "top-customers",
        //     title: "Top customers branch",
        //     icon: "👥",
        //     name: topCustomersBranch ? getBranchName(topCustomersBranch) : "-",
        //     value: topCustomersBranch
        //         ? formatNumber(topCustomersBranch.unique_customers)
        //         : "-",
        //     sub: topCustomersBranch
        //         ? `${Number(topCustomersBranch?.customer_percentage ?? 0).toFixed(2)}% of total customers`
        //         : undefined,
        // },
        {
            key: "total-customers",
            title: "Total customers",
            icon: "👥",
            name: topCustomersBranch ? getBranchName(topCustomersBranch) : "-",
            value: totalCustomersAll ? formatNumber(totalCustomersAll) : "-",
            // sub: topCustomersBranch
            //     ? `Top branch has ${formatNumber(topCustomersBranch.unique_customers)} customers` 
            //     : undefined,
        },
        {
            key: "worst-performer",
            title: "Worst performer",
            icon: "📉",
            name: worstSalesBranch ? getBranchName(worstSalesBranch) : "-",
            value: worstSalesBranch ? money(worstSalesBranch?.total_sales ?? 0) : "-",
        },
    ];
    return (
        <Card className="p-4">
            <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                    <h3 className="text-base font-semibold">Branch insights</h3>
                    <p className="text-sm ">
                        Quick highlights for the top-performing branches across key metrics.
                    </p>
                </div>
                <div className="rounded-full border border-indigo-200/70 bg-indigo-100/70 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300">
                    Highlights
                </div>
            </div>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                {insights.map((item) => (
                    <div
                        key={item.key}
                        className="rounded-2xl border border-slate-200/70 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/70"
                    >
                        <div className="mb-3 flex items-center gap-2">
                            <span className="text-lg">{item.icon}</span>
                            <span className="text-sm font-medium ">
                                {item.title}
                            </span>
                        </div>

                        <div className="space-y-1">
                            <div className="text-base font-semibold">
                                {item.name}
                            </div>
                            <div className="text-xl font-bold tracking-tight">
                                {item.value}
                            </div>
                            {item.sub ? (
                                <div className="text-sm">{item.sub}</div>
                            ) : null}
                        </div>
                    </div>
                ))}
            </div>
        </Card>
    );
}