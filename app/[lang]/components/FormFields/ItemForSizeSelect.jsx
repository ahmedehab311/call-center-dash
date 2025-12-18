import { Controller } from "react-hook-form";
import { Label } from "@/components/ui/label";
import Select from "react-select";
function ItemForSizeSelect({
  control,
  AllItemOptions,
  errorSize,
  isLoading,
  selectStyles,
  isEditing,
  errors,
  register,
}) {

  const displayOptions =
    isLoading
      ? [{ value: "", label: "Loading sizes..." }]
      : errorSize
        ? [{ value: "", label: "Failed to load sizes" }]
        : AllItemOptions?.length > 0
          ? AllItemOptions
          : [{ value: "", label: "No sizes found" }];
  return (
    <div className="col-span-2 flex flex-col lg:items-center lg:flex-row lg:gap-0 gap- mb-2">
      <Label className="lg:min-w-[160px] capitalize">Item:</Label>
      <div className="flex flex-col w-full">
        <Controller
          name="item_id"
          control={control}
          render={({ field }) => (
            <Select
              {...field}
              options={displayOptions}
              placeholder="Select item"
              className="z-50 "
              isLoading={isLoading}
              isDisabled={AllItemOptions?.length === 1 || isEditing}
              styles={selectStyles}
            />
          )}
        />

        {errors.item_id && (
          <span className="text-red-500 text-sm mt-1">
            {errors.item_id.message}
          </span>
        )}
      </div>
    </div>
  );
}

export default ItemForSizeSelect;
