import Select from "react-select";
import { Controller } from "react-hook-form";
import { Label } from "@/components/ui/label";

export default function ItemField({
    errors,
    itemOptions,
    control,
    selectStyles,
    isEditing,
}) {
    return (
        <div className="col-span-2 flex flex-col lg:items-center lg:flex-row lg:gap-0 gap-2 mt-3">
            <Label className="lg:min-w-[160px]">Item:</Label>

            <div className="flex flex-col w-full">
                <Controller
                    name="item"
                    control={control}
                    render={({ field }) => (
                        <Select
                            {...field}
                            options={itemOptions}
                            placeholder="Select Item"
                            className="w-[50%] z-50"
                            isDisabled={isEditing}
                            styles={selectStyles}
                            value={field.value || []}
                            onChange={field.onChange}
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
