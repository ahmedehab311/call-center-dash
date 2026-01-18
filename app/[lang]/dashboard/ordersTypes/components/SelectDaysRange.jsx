import { useThemeColor } from "@/hooks/useThemeColor";
import { selectStyles } from "@/lib/utils"
import Select from "react-select"
function SelectDaysRange({ daysNumberOptions, handledaysNumberChange, hasSearched, isOnline, isLoadingorders ,selectedDayNumber}) {
    const { theme, color } = useThemeColor();
    return (
        <Select
            placeholder="Select day"
            className="react-select mb-0"
            classNamePrefix="select"
            options={daysNumberOptions}
            onChange={handledaysNumberChange}
            isClearable={true}
            styles={selectStyles(theme, color)}
            value={daysNumberOptions.find(
                (option) => option.value === selectedDayNumber
            )}
            isDisabled={hasSearched || !isOnline || isLoadingorders}
        />
    )
}

export default SelectDaysRange