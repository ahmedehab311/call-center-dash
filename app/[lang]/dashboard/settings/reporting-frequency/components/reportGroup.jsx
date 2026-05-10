import {
    BarChart3,
    Building2,
    Check,
    SlidersHorizontal,
    Users,
    Truck,
    ShoppingCart,
    Package,
    Gift,
    PieChart,
    Store,
    MapPinned,
} from "lucide-react";

function ReportIcon({ reportId }) {
    const className = "h-5 w-5";

    const icons = {
        branch_analysis: <PieChart className={className} />,
        agent_reports: <Users className={className} />,
        area_reports: <MapPinned className={className} />,
        branch_reports: <Building2 className={className} />,
        customer_reports: <Users className={className} />,
        delivery_reports: <Truck className={className} />,
        item_sales: <Package className={className} />,
        order_sales: <ShoppingCart className={className} />,
        source_summary: <SlidersHorizontal className={className} />,
        gift_cards: <Gift className={className} />,
    };

    return icons[reportId] || <BarChart3 className={className} />;
}

export default function ReportGroup({ report, onToggle }) {
    return (
        <button
            type="button"
            onClick={() => onToggle(report.id)}
            className={[
                "flex w-full items-center gap-4 rounded-xl border px-5 py-5 text-left transition",
                report.checked
                    ? "border-orange-500 bg-orange-500/10"
                    : "border-slate-700 bg-[#151f31] hover:border-slate-500",
            ].join(" ")}
        >
            <span
                className={[
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition",
                    report.checked
                        ? "border-orange-500 bg-orange-500 text-black"
                        : "border-slate-700 text-slate-500",
                ].join(" ")}
            >
                {report.checked && <Check className="h-3.5 w-3.5" />}
            </span>

            <span
                className={[
                    "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg",
                    report.checked
                        ? "bg-orange-500/15 text-orange-500"
                        : "bg-slate-800 text-slate-300",
                ].join(" ")}
            >
                <ReportIcon reportId={report.id} />
            </span>

            <span className="min-w-0 flex-1">
                <span className="block text-base font-bold text-white">
                    {report.title}
                </span>
                <span className="mt-1 block truncate text-sm text-sky-100">
                    {report.description}
                </span>
            </span>
        </button>
    );
}