import Select from "react-select";
import { Controller } from "react-hook-form";
import { Label } from "@/components/ui/label";
export default function MenuField({
  menuOptions,
  isLoading,
  errorMenu,
  errors,
  control,
  selectStyles,
  isEditing 
}) {
  const displayOptions =
    isLoading
      ? [{ value: "", label: "Loading menus..." }]
      : errorMenu
        ? [{ value: "", label: "Failed to load menus" }]
        : menuOptions?.length > 0
          ? menuOptions
          : [{ value: "", label: "No menus found" }];

  return (
    <div className="col-span-2 flex flex-col lg:items-center lg:flex-row lg:gap-0 gap-2 mb-3">
      <Label className="lg:min-w-[160px]">Menu:</Label>
      <div className="flex flex-col w-full">
        <Controller
          name="menu_id"
          control={control}
          render={({ field }) => (
            <Select
              {...field}
              options={displayOptions}
              placeholder="Select Menu"
              className="w-[50%] z-[110]"
              isDisabled={menuOptions?.length === 1 || isEditing}
              styles={selectStyles}
              isLoading={isLoading}
              value={field.value}
              onChange={(selected) => field.onChange(selected)}

            />
          )}
        />

        {errors.menu_id && (
          <span className="text-red-500 text-sm mt-1">
            {errors.menu_id.message}
          </span>
        )}
      </div>
    </div>
  );
}
// export default MenuField;
