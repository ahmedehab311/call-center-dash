import { selectStyles } from "@/lib/utils";
import Select from "react-select";
import { Controller } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { useThemeColor } from "@/hooks/useThemeColor";
export default function ParentSectionSelect({
  errors,
  sectionsOptions,
  control,
  isLoading,
  errorSection,
  loadingAssignItemToSection,
  isEditing, item = false,
  name
  , onChangeSection
}) {
  const { theme, color } = useThemeColor();
  const displayOptions =
    isLoading
      ? [{ value: "", label: "Loading sections ..." }]
      : errorSection
        ? [{ value: "", label: "Failed to load sections" }]
        : sectionsOptions?.length > 0
          ? sectionsOptions
          : [{ value: "", label: "No sections found" }];

  return (
    <div className="col-span-2 flex flex-col lg:items-center lg:flex-row lg:gap-0 gap-2">
      <Label className="lg:min-w-[160px] text-important">{item ? "section:" : "Parent section:"}</Label>
      <div className="flex flex-col w-full">
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <Select
              {...field}
              options={displayOptions}
              placeholder="Select section"
              className="z-[100]"
              isDisabled={sectionsOptions?.length === 1 || isEditing || loadingAssignItemToSection}
              styles={selectStyles(theme, color)}
              value={field.value ?? null}
              onChange={(selected) => {
                if (onChangeSection) {
                  onChangeSection(selected, field.onChange);
                } else {
                  field.onChange(selected);
                }
              }}
              isLoading={isLoading || loadingAssignItemToSection}

            />
          )}
        />
        {errors[name] && (
          <span className="text-red-500 text-sm mt-1">
            {errors[name]?.message}
          </span>
        )}
      </div>
    </div>
  );
}
