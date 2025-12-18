import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function InputType({ label, registerName, isEditing, register, errors, type }) {

    return (

        <div className="col-span-2 flex flex-col lg:flex-row lg:items-center">
            <Label className="lg:min-w-[160px] capitalize">{label}:</Label>
            <div className="flex flex-col w-full text-important">
                <Input
                    type={type}
                    {...register(registerName)}
                    className="text-important font-bold mb-2"
                    // maxLength={maxLength}
                    disabled={isEditing}
                />
                {errors[registerName] && (
                    <span className="text-red-500 text-sm mt-1">
                        {errors[registerName]?.message}
                    </span>
                )}
            </div>
        </div>
    )
}

export default InputType