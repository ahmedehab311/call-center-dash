import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function TextInputField({
  register,
  errors,
  name,
  label,
  type = "text",
  placeholder = "",
  isEditing = false,
  created = false,
  maxLength,
}) {
  return (
    <div className={`flex items-center justify-between mb-2 gap-2 ${created ? "" : "w-[50%]"}`}>
      <div className="col-span-2 flex flex-col lg:flex-row lg:items-center w-full">
        <Label className="lg:min-w-[160px] capitalize">{label}:</Label>

        <div className="flex flex-col w-full text-important">
          <Input
            {...register(name)}
            type={type}
            placeholder={placeholder}
            maxLength={maxLength}
            className="w-full text-important font-bold"
            disabled={isEditing}
          />

          {errors?.[name] && (
            <span className="text-red-500 text-sm mt-1">
              {errors[name]?.message}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}