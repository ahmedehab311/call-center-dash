import Select from "react-select";
import { Controller } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";
export default function ParentSectionSelect({
  errors,
  sectionsOptions,
  Sections,
  control,
  selectStyles,
  isEditing, item = false
}) {
  const [lazySectionOptions, setLazySectionOptions] = useState([]);
  const [loadingSections, setLoadingSections] = useState(true);
  useEffect(() => {
    if (Sections) {
      setLazySectionOptions(
        Sections.map(item => ({ value: item.id, label: item.name_en }))
      );
      setLoadingSections(false);
    }
  }, [Sections]);

  const displayOptions = loadingSections
    ? [{ value: "", label: "Loading sections..." }]
    : lazySectionOptions;

  return (
    <div className="col-span-2 flex flex-col lg:items-center lg:flex-row lg:gap-0 gap-2">
      <Label className="lg:min-w-[160px] text-important">{item ? "section:" : "Parent section:"}</Label>
      <div className="flex flex-col w-full">
        <Controller
          name="ParentSection"
          control={control}
          render={({ field }) => (
            <Select
              {...field}
              options={displayOptions}
              placeholder="Select section"
              className="w-[50%] z-[100]"
              isDisabled={sectionsOptions?.length === 1 || isEditing}
              styles={selectStyles}
              value={field.value}
              onChange={(selected) => field.onChange(selected)}
              isLoading={loadingSections}
            />
          )}
        />
        {errors.ParentSectionSelect && (
          <span className="text-red-500 text-sm mt-1">
            {errors.ParentSectionSelect.message}
          </span>
        )}
      </div>
    </div>
  );
}
