import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
export default function MenuItemId({
  register,
  errors,
  isEditing,
}) {
  return (
    <div className=" flex items-center mb-2">
      <Label className="lg:min-w-[160px] capitalize">menu item id:</Label>
      <div className="flex flex-col w-full items-center">
        <Input
          {...register("menuItemId", { valueAsNumber: true })}
          disabled={isEditing}
          type="number"
        />
        {errors.menuItemId && (
          <span className="text-red-500 text-sm mt-1">
            {errors.menuItemId.message}
          </span>
        )}
      </div>
    </div>
  );
}
