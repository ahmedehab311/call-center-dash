
import { Button } from "@/components/ui/button"
import {
    DialogFooter,
} from "@/components/ui/dialog";
import { complaintOptions } from "./Schema";
import { Textarea } from "@/components/ui/textarea";
import { useThemeColor } from "@/hooks/useThemeColor";
import Select from "react-select";
import { selectStyles } from "@/lib/utils";
import { FaSpinner } from "react-icons/fa";
import { Input } from "@/components/ui/input";
function FormComplain({ onSubmit, selectedComplaint, handleComplaintChange, register, errors, loading }) {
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
                    autoFocus={false}
                    // blurInputOnSelect={true}
                    // controlShouldRenderValue={true}
                    // onMenuOpen={() => {
                    //     document.activeElement?.blur();
                    // }}

                />
                {errors.complaint && (
                    <p className="text-red-500 text-sm mt-1">
                        {errors.complaint.message}
                    </p>
                )}
            </div>
            {selectedComplaint?.label === "Other" && (
                <div>
                    <Input
                        {...register("titleOtherText")}
                        className=""
                        rows={4}
                         maxLength={64}
                        placeholder="Please describe your title complaint..."
                    />
                    {errors.titleOtherText && (
                        <p className="text-red-500 text-sm mt-1">
                            {errors.titleOtherText.message}
                        </p>
                    )}
                </div>
            )}
            <div>
                <Textarea
                    {...register("descText")}
                    className=""
                    rows={4}
                    maxLength={64}
                    placeholder="Please describe your complaint..."
                />
                {errors.descText && (
                    <p className="text-red-500 text-sm mt-1">
                        {errors.descText.message}
                    </p>
                )}
            </div>


            <DialogFooter>

                <Button type="submit" className="capitalize self-end min-w-[140px]">
                    {
                        loading ?
                            <FaSpinner className="animate-spin" /> : "Submit"

                    }
                </Button>
            </DialogFooter>
        </form>
    )
}

export default FormComplain