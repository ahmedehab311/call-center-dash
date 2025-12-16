import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function PosSectionId({ label, registerName, isEditing, register, errors, type }) {
    console.log("registerName",registerName);
    
    return (
        
        <div className="col-span-2 flex flex-col lg:flex-row lg:items-center">
            <Label className="lg:min-w-[160px] capitalize">{label}:</Label>
            <div className="flex flex-col w-full text-important">
                <Input
                    type={type}
                    {...register(registerName)}
                    className=" w-[50%] text-important font-bold mb-3"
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

export default PosSectionId