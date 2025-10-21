
import { Button } from "@/components/ui/button"
import {
    DialogFooter,
} from "@/components/ui/dialog";
import { complaintOptions } from "./Schema";
import { Textarea } from "@/components/ui/textarea";
import { useThemeColor } from "@/hooks/useThemeColor";
import Select from "react-select";
import { selectStyles } from "@/lib/utils";
function FormComplain({ onSubmit, selectedComplaint, handleComplaintChange, register, errors }) {
    const { theme, color } = useThemeColor();
    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <div>
                <Select
                    placeholder="Select Complaint"
                    className="w-full"
                    classNamePrefix="select"
                    styles={selectStyles(theme, color)}
                    options={complaintOptions.map((item) => ({
                        value: item.id,
                        label: item.label,
                    }))}
                    value={
                        selectedComplaint
                            ? {
                                value: selectedComplaint.id,
                                label: selectedComplaint.label,
                            }
                            : null
                    }
                    onChange={(option) => {
                        handleComplaintChange(option)
                    }}
                />
                {errors.complaint && (
                    <p className="text-red-500 text-sm mt-1">
                        {errors.complaint.message}
                    </p>
                )}
            </div>

            {selectedComplaint?.label === "Other" && (
                <div>
                    <Textarea
                        {...register("otherText")}
                        className=""
                        rows={4}
                        placeholder="Please describe your complaint..."
                    />
                    {errors.otherText && (
                        <p className="text-red-500 text-sm mt-1">
                            {errors.otherText.message}
                        </p>
                    )}
                </div>
            )}

            <DialogFooter>
                <Button type="submit" className="capitalize self-end">
                    Submit
                </Button>
            </DialogFooter>
        </form>
    )
}

export default FormComplain