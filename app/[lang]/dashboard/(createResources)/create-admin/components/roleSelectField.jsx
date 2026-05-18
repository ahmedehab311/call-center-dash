import { selectStyles } from "@/lib/utils";
import Select from "react-select";
import { Controller } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { useThemeColor } from "@/hooks/useThemeColor";

export default function RoleSelectField({
  errors,
  control,
  roleOptions = [],
  name = "role",
  label = "Role:",
  isLoading = false,
  errorRole = false,
  isEditing = false,
}) {
  const { theme, color } = useThemeColor();

  const displayOptions = isLoading
    ? [{ value: "", label: "Loading roles ..." }]
    : errorRole
      ? [{ value: "", label: "Failed to load roles" }]
      : roleOptions?.length > 0
        ? roleOptions
        : [{ value: "", label: "No roles found" }];

  return (
    <div className="col-span-2 flex flex-col lg:items-center lg:flex-row lg:gap-0 gap-2">
      <Label className="lg:min-w-[160px] text-important">
        {label}
      </Label>

      <div className="flex flex-col w-full">
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <Select
              options={displayOptions}
              placeholder="Select role"
              className="z-[100]"
              isDisabled={isEditing || isLoading || !!errorRole}
              styles={selectStyles(theme, color)}
              value={
                displayOptions.find((option) => option.value === field.value) ||
                null
              }
              onChange={(selected) => field.onChange(selected?.value || "")}
              isLoading={isLoading}
            />
          )}
        />

        {errors?.[name] && (
          <span className="text-red-500 text-sm mt-1">
            {errors[name]?.message}
          </span>
        )}
      </div>
    </div>
  );
}