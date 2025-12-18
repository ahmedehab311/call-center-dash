import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import StatusHandler from "@/lib/StatusHandler";

export default function PriceField({ PriceLists, prices = [], isEditing, register, isLoadingPriceLists, errorPriceLists }) {
  return (
    <StatusHandler
      isLoading={isLoadingPriceLists}
      error={errorPriceLists}
      isEmpty={PriceLists?.empty === true}
      emptyMessage={PriceLists?.messageRes || "No prices found"}
      loadingMessage="Loading prices"
      errorMessage="Error loading prices "
    >
      <div className="flex flex-col gap-2 ">
        {PriceLists?.map((list) => {
          const priceObj = prices?.find((p) => p.price_list === list.id);
          const price = priceObj?.price ?? "";

          return (
            <div key={list.id} className="flex flex-row justify-between gap-2 w-full">
              <Label className="lg:min-w-[150px] capitalize"></Label>
              <Input
                type="text"
                disabled={isEditing}
                value={list.name_en}
                readOnly
                // className="border p-2 text-sm rounded w-full"
                className="capitalize"
              />

              <Input
                disabled={isEditing}
                type="number"
                step="0.01"
                min="0"
                placeholder="Add Price"
                defaultValue={price}
                {...register(`prices.${list.id}`, { valueAsNumber: true })}
                className="text-"
              // onFocus={(e) => e.target.value = ""}
              />
            </div>
          );
        })}
      </div>
    </StatusHandler>

  );
}
