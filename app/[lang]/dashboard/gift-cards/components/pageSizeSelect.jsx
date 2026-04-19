import Select from "react-select";
import { useMemo } from "react";
import { useThemeColor } from '@/hooks/useThemeColor';
import { selectStyles } from "@/lib/utils";
const pageSizeOptions = [
  { value: 10, label: "10" },
  { value: 25, label: "25" },
  { value: 50, label: "50" },
  { value: 100, label: "100" },
];

export default function PageSizeSelect({
  value = 10,
  onChange,
  styles,
  placeholder = "Items per page",
  isDisabled = false,
}) {
      const { theme, color } = useThemeColor();
  const selectedOption = useMemo(() => {
    return pageSizeOptions.find((opt) => opt.value === value) || pageSizeOptions[0];
  }, [value]);

  const handleChange = (selected) => {
    const newValue = selected?.value ?? 10;
    onChange?.(newValue);
  };

  return (
    <div className="min-w-[120px]">
      <Select
        options={pageSizeOptions}
        value={selectedOption}
        onChange={handleChange}
        isClearable={false}
        isDisabled={isDisabled}
        placeholder={placeholder}
          styles={selectStyles(theme, color)}
      />
    </div>
  );
}