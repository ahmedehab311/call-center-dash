import Select from "react-select";
import { Controller } from "react-hook-form";
import { Label } from "@/components/ui/label";
export default function ItemField({
    itemOptions,
    isLoading,
    errorItems,
    errors,
    control,
    selectStyles,
    isEditing,
}) {
    const displayOptions =
        isLoading
            ? [{ value: "", label: "Loading items..." }]
            : errorItems
                ? [{ value: "", label: "Failed to load items" }]
                : itemOptions?.length > 0
                    ? itemOptions
                    : [{ value: "", label: "No items found" }];

    return (
        <div className="col-span-2 flex flex-col lg:items-center lg:flex-row lg:gap-0 gap-2 my-3">
            <Label className="lg:min-w-[160px]">Item:</Label>

            <div className="flex flex-col w-full">
                <Controller
                    name="item"
                    control={control}
                    render={({ field }) => (
                        <Select
                            {...field}
                            options={displayOptions}
                            isLoading={isLoading}
                            placeholder="Select Item"
                            className="w-[50%] z-[60]"
                            isDisabled={isEditing}
                            styles={selectStyles}
                            value={field.value || []}
                            onChange={(selected) => field.onChange(selected)}
                            isMulti
                        />
                    )}
                />

                {errors.item && (
                    <span className="text-red-500 text-sm mt-1">
                        {errors.item.message}
                    </span>
                )}
            </div>
        </div>
    );
}
