import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function PriceField({ PriceLists, prices, isEditing }) {
  return (
    <div className="flex flex-col gap-2 max-w-md">
      {PriceLists?.map((list) => {
        const priceObj = prices?.find((p) => p.price_list === list.id);
        const price = priceObj?.price ?? "0.00";

        return (
          <div key={list.id} className="flex flex-row gap-2 w-full">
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
              value={parseFloat(price).toFixed(2)}
              className="text-right"
            />
          </div>
        );
      })}
    </div>
  );
}
