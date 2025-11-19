// components/FormFields/NameFields.jsx
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function NameFields({
  register,
  errors,
  labelEn,
  labelAr,
  maxLength,
  isEditing,
  className=''
}) {
  return (
    <div className="flex items-center gap-8 w-[61%] ">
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
      <div className="col-span-2 flex flex-col lg:flex-row lg:items-center">
        <Label className="lg:min-w-[160px]  capitalize text-important">{labelAr}:</Label>
        <div className="flex flex-col w-full">
          <Input
            {...register("arName")}
            className="w-full text-important font-bold"
            // maxLength={maxLength}
            disabled={isEditing}
          />
          {errors.arName && (
            <span className="text-red-500 text-sm mt-1">
              {errors.arName.message}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
