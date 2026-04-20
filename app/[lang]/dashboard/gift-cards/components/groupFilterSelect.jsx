import Select from "react-select";
import { useThemeColor } from '@/hooks/useThemeColor';
import { selectStyles } from "@/lib/utils";
export default function GroupFilterSelect({
    groups = [],
    selectedGroup,
    setSelectedGroup,
    isLoading = false,
    onClear,
}) {
    const { theme, color } = useThemeColor();
    const options = Array.isArray(groups)
        ? groups.map((group) => ({
            value: group,
            label: group,
        }))
        : [];

    return (
        <div className="w-[220px]">
            <Select
                options={options}
                value={
                    selectedGroup
                        ? { value: selectedGroup, label: selectedGroup }
                        : null
                }
                onChange={(option) => {
                    const value = option?.value || "";
                    setSelectedGroup(value);

                    if (!value && onClear) {
                        onClear();
                    }
                }}
                placeholder="Filter by card group"
                isClearable={true}
                isDisabled={isLoading}
                styles={selectStyles(theme, color)}
            />
        </div>
    );
}