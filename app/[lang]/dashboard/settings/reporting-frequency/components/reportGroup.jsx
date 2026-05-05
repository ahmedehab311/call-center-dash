import {
    BarChart3,
    Building2,
    ChevronDown,
    ChevronUp,
    Minus,
    SlidersHorizontal,
} from "lucide-react";
import { useState } from "react";

function GroupIcon({ type }) {
    const className = "h-4 w-4";

    if (type === "sliders") return <SlidersHorizontal className={className} />;
    if (type === "building") return <Building2 className={className} />;

    return <BarChart3 className={className} />;
}

export default function ReportGroup({ group, onToggleItem, onToggleGroup }) {
    const selectedCount = group?.items.filter((item) => item?.checked).length;
    const totalCount = group?.items.length;
    const isSelected = selectedCount > 0;
    const [isOpen, setIsOpen] = useState(group?.id === "orders");

    return (
        <div
            className={[
                "rounded-xl border bg-[#151f31] transition",
                isSelected ? "border-orange-500" : "border-slate-700",
            ].join(" ")}
        >
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className="grid w-full grid-cols-[auto_auto_1fr_auto_auto] items-center gap-3 px-4 py-4 text-left"
            >
                <span
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggleGroup(group.id);
                    }}
                    className={[
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition",
                        isSelected
                            ? "border-orange-500 text-orange-500"
                            : "border-slate-700 text-slate-500",
                    ].join(" ")}
                >
                    {isSelected && <Minus className="h-3.5 w-3.5" />}
                </span>

                <span
                    className={[
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                        isSelected
                            ? "bg-orange-500/15 text-orange-500"
                            : "bg-slate-800 text-slate-400",
                    ].join(" ")}
                >
                    <GroupIcon type={group?.icon} />
                </span>

                <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold">{group?.title}</span>
                    <span className="mt-1 block truncate text-xs text-sky-200">
                        {group?.description}
                    </span>
                </span>

                <span
                    className={[
                        "rounded-full px-2 py-1 text-xs font-bold",
                        isSelected
                            ? "bg-orange-500/15 text-orange-500"
                            : "text-slate-300",
                    ].join(" ")}
                >
                    {selectedCount}/{totalCount}
                </span>

                <span className="text-slate-400">
                    {isOpen ? (
                        <ChevronUp className="h-4 w-4" />
                    ) : (
                        <ChevronDown className="h-4 w-4" />
                    )}
                </span>
            </button>

            {isOpen && (
                <div className="grid gap-3 px-4 pb-4 sm:grid-cols-2">
                    {group.items.map((item) => (
                        <label
                            key={item.id}
                            className={[
                                "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition",
                                item.checked
                                    ? "bg-orange-500/10 text-white"
                                    : "text-sky-200 hover:bg-slate-800",
                            ].join(" ")}
                        >
                            <input
                                type="checkbox"
                                checked={item?.checked}
                                onChange={() => onToggleItem(group?.id, item?.id)}
                                className="peer hidden"
                            />

                            <span
                                className={[
                                    "flex h-4 w-4 shrink-0 items-center justify-center rounded border-2",
                                    item?.checked
                                        ? "border-orange-500 bg-orange-500 text-black"
                                        : "border-slate-700",
                                ].join(" ")}
                            >
                                {item?.checked && <span className="text-xs font-black">✓</span>}
                            </span>

                            {item?.title}
                        </label>
                    ))}
                </div>
            )}
        </div>
    );
}