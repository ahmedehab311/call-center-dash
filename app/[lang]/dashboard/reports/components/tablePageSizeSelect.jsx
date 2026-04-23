// components/TablePageSizeSelect.jsx

import Select from "react-select";
import { Card } from "@/components/ui/card";
import { selectStyles } from '@/lib/utils';
import { useThemeColor } from '@/hooks/useThemeColor';

const DEFAULT_LIMIT_OPTIONS = [
    { value: 10, label: "10" },
    { value: 25, label: "25" },
    { value: 50, label: "50" },
    { value: 100, label: "100" },
];

export function TablePageSizeSelect({
    value,
    onChange,
    options = DEFAULT_LIMIT_OPTIONS,
    totalCount = 0,
}) {
    const { theme, color } = useThemeColor();

    const selected = options.find((o) => o.value === value) || null;
    if (totalCount < options[0].value) return null;

    return (
        <div className="w-28">
            <Select
                options={options}
                value={selected}
                onChange={(opt) => onChange(opt?.value || options[0].value)}
                styles={selectStyles(theme, color)}
                placeholder="Rows"
                isSearchable={false}
            />
        </div>
    );
}