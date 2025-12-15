import Select from "react-select";
import { useForm, Controller } from "react-hook-form";
import { Label } from "@/components/ui/label";

function RestaurantField({
  errors,
  restaurantOptions,
  control,
  selectStyles,
  isEditing,
  isLoading,
  error: errorRestaurant
}) {
  const displayOptions =
    isLoading
      ? [{ value: "", label: "Loading restaurants..." }]
      : errorRestaurant
        ? [{ value: "", label: "Failed to load restaurants" }]
        : restaurantOptions?.length > 0
          ? restaurantOptions
          : [{ value: "", label: "No restaurants found" }];

  return (
    <div className="col-span-2 flex flex-col lg:items-center lg:flex-row lg:gap-0 gap-2 mb-2">
      <Label className="lg:min-w-[160px]">Restaurant:</Label>
      <div className="flex flex-col w-full">
        <Controller
          name="restaurant_id"
          control={control}
          render={({ field }) => (
            <Select
              {...field}
              options={displayOptions}
              placeholder="Select Restaurant"
              className="w-[50%] z-50"
              isDisabled={restaurantOptions?.length === 1 || isEditing}
              isLoading={isLoading}
              styles={selectStyles}
            />
          )}
        />

        {errors.restaurant_id && (
          <span className="text-red-500 text-sm mt-1">
            {errors.restaurant_id.message}
          </span>
        )}
      </div>
    </div>
  );
}

export default RestaurantField;
