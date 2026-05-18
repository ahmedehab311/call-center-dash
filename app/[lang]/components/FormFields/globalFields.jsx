// components/FormFields/NameFields.jsx
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function NameFields({
  register,
  errors,
  labelEn,
  labelAr,
  isEditing, created
}) {
  return (
    <div className={`flex items-center justify-between mb-2 gap-2 ${created ? "" : "w-[50%]"}`}>
      <div className="col-span-2 flex flex-col lg:flex-row lg:items-center">
        <Label className="lg:min-w-[160px] capitalize">{labelEn}:</Label>
        <div className="flex flex-col w-full text-important">
          <Input
            {...register("enName")}
            className=" w-full text-important font-bold"
            // maxLength={maxLength}
            disabled={isEditing}
          />
          {errors.enName && (
            <span className="text-red-500 text-sm mt-1">
              {errors.enName.message}
            </span>
          )}
        </div>
      </div>
 
    </div>
  );
}
