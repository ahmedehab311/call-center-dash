import { ArrowUp } from "lucide-react";

export function colLabel(label, columnKey, sortedBy) {
    if (!sortedBy || sortedBy !== columnKey) return label;
    return (
        <span className="inline-flex items-center gap-1">
            {label} <ArrowUp size={14} />
        </span>
    );
}