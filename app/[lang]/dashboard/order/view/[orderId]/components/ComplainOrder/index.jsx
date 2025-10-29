
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { useThemeColor } from "@/hooks/useThemeColor";
import StatusHandler from "@/lib/StatusHandler";
import { Button } from "@/components/ui/button"
import { X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { complaintSchema } from "./Schema";
import FormComplain from "./formComplain";
import IsDataComplaint from "./isDataComplaint";
import { createComplain } from "./apis/index";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useAuth } from "@/provider/TokenContext";
function ComplaneOrder({ orderId, userId, complaintData, refetchViewOrder, isLoadingViewOrder, errorViewOrder }) {


    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors }, reset
    } = useForm({
        resolver: zodResolver(complaintSchema),
        defaultValues: {
            complaint: null,
            otherText: "",
            titleText: "",
        },
    });
    const { token } = useAuth();

    const { apiBaseUrl } = useSubdomin();
    const [open, setOpen] = useState(false);
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [otherText, setOtherText] = useState("");
    const [titleText, setTitleText] = useState("");
    const [loading, setLoading] = useState(false)

    const handleComplaintChange = (option) => {
        const selected = { id: option.value, label: option.label };
        setSelectedComplaint(selected);
        setValue("complaint", selected);
    };


    const onSubmit = async (data) => {
        setLoading(true)
        try {
            const complaintTitleText = data.complaint.label === 'Other' ? data.otherText : data.complaint.label;
            const complaintText = data.complaint.label === 'Other' ? data.otherText : data.complaint.label;

            const payload = {
                userId,
                orderId,
                description: complaintText
            };

            const response = await createComplain(token, apiBaseUrl, payload);

            if (response.status === 200) {
                setOpen(false);
                toast.success("Complaint Submitted Successfully");
                refetchViewOrder()
                setOtherText("");
                setTitleText("");
                setSelectedComplaint(null);
                reset();
            } else {
                toast.error("Failed to submit complaint");
            }
        } catch (error) {
            console.error("Submission error:", error);
            toast.error(`Error: ${error.message}`);
        }
        finally{
            setLoading(false)
        }
    };

    return (

        <Dialog open={open} onOpenChange={setOpen} >
            <DialogTrigger asChild>
                {!isLoadingViewOrder && (
                    <Button className={`mt-2 capitalize ${complaintData ? "bg-red-600 hover:bg-red-500" : ""}`} >{complaintData ? "view Complain" : "Complain"}</Button>
                )}
            </DialogTrigger>
{/* size={complaintData ? "2xl" : "spical"}  */}
            <DialogContent hiddenCloseIcon={true}  size={complaintData ? "2xl" : "spical"} className="p- ounded-2xl flex flex-col gap-4">
                <DialogHeader className='flex items-center justify-between '>
                    <DialogTitle className="text-important">Complaint</DialogTitle>
                    <DialogPrimitive.Close className=" rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                        <X className="h-4 w-4" />
                        <span className="sr-only">Close</span>
                    </DialogPrimitive.Close>

                </DialogHeader>


                <StatusHandler
                    isLoading={isLoadingViewOrder}
                    error={errorViewOrder}
                    loadingMessage="Loading complaint ..."
                    errorMessage="Error loading complaint ">
                    {complaintData ? <IsDataComplaint complaintData={complaintData}  setOpen={setOpen}/> :
                        <FormComplain
                            onSubmit={handleSubmit(onSubmit)}
                            selectedComplaint={selectedComplaint}
                            handleComplaintChange={handleComplaintChange}
                            register={register}
                            errors={errors}
                            otherText={otherText}
                            titleText={titleText}
                            loading={loading}
                        />
                    }
                </StatusHandler>
            </DialogContent>
        </Dialog>


    )
}

export default ComplaneOrder