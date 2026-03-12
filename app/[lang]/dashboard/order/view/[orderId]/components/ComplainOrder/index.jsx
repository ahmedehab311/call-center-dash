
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
import { FileEdit } from "lucide-react";
export function getStatusColor(status) {
    const colors = {
        resolved: "border-[1px] border-green-400 px-2 py-1 rounded-[10px]",
        open: "border-[1px] border-primary px-2 py-1 rounded-[10px]",
        closed: "border-[1px] border-red-600 px-2 py-1 rounded-[10px]",

    };

    return colors[status?.toLowerCase()] || "border border-gray-300 text-gray-700 bg-gray-50";
}
    function ComplaneOrder({ orderId, userId, orderorderCode,complaintData, refetchViewOrder, isLoadingViewOrder, errorViewOrder, OrderDetails, setShowDialog, showDialog  ,pendingComplaintStatus,
  setPendingComplaintStatus,
  handleChangeStatus, }) {
        const statusColor = getStatusColor(complaintData?.status);
        const isBlocked = ["Canceled", "Rejected"].includes(OrderDetails?.status);

        const {
            register,
            handleSubmit,
            setValue,
            watch,
            formState: { errors },
            reset
        } = useForm({
            resolver: zodResolver(complaintSchema),
            defaultValues: {
                complaint: null,
                descText: "",
                titleOtherText: "",
            },
        });

        const { token } = useAuth();
        const { apiBaseUrl } = useSubdomin();
        const [selectedComplaint, setSelectedComplaint] = useState(null);
        const [descText, setDescText] = useState("");
        const [titleOtherText, setTitleOtherText] = useState("");
        const [loading, setLoading] = useState(false)
        const [open, setOpen] = useState(false);
        const handleComplaintChange = (option) => {
            const selected = { id: option.value, label: option.label };
            setSelectedComplaint(selected);
            setValue("complaint", selected);
        };

   

        const onSubmit = async (data) => {
            console.log('data:', data);
            const { complaint, descText, titleOtherText } = data;

            const payload = {
                userId,
                orderId,
                description: descText,
                reason: complaint.label,
                order_code:orderorderCode
            };


            if (complaint.label === "Other" && titleOtherText?.trim()) {
                payload.otherReason = titleOtherText.trim();
            }

            console.log('payload:', payload);
            setLoading(true)
            try {

                const response = await createComplain(token, apiBaseUrl, payload);

                if (response.status === 200) {
                    setOpen(false);
                    toast.success("Complaint Submitted Successfully");
                    refetchViewOrder()
                    setSelectedComplaint(null);
                    reset();
                    setShowDialog(false)
                } else {
                    toast.error("Failed to submit complaint");
                }
            } catch (error) {
                console.error("Submission error:", error);
                toast.error(`Error: ${error.message}`);
            }
            finally {
                setLoading(false)
            }
        };

        return (
            <Dialog open={showDialog} onOpenChange={setShowDialog}>
                <DialogTrigger asChild>
                    {!isLoadingViewOrder && (
                        complaintData ? (
                            <div className="flex items-center gap-2 ">

                                {complaintData.status && (
                                    <span
                                        className={`text-sm px-2 py-[2px] rounded-md border cursor-pointer ${complaintData.status === "resolved"
                                            ? "text-green-600"
                                            : complaintData.status === "opened"
                                                ? "text-primary"
                                                : "text-red-600"
                                            }`}
                                    >
                                        Complaint {complaintData.status}
                                    </span>
                                )}
                            </div>
                        ) : (

                            OrderDetails?.status !== "Canceled" &&
                            OrderDetails?.status !== "Rejected" && (
                                <span className="text-sm px-2 py-[2px] rounded-md border cursor-pointer text-primary flex items-center gap-2">
                                    Create Complaint <FileEdit className="w-4 h-4" />
                                </span>
                            )
                        )
                    )}

                </DialogTrigger>
                {/* size={complaintData ? "2xl" : "spical"}  */}
                <DialogContent hiddenCloseIcon={true} size={complaintData ? "2xl" : "spical"} className="p- ounded-2xl flex flex-col gap-4">
                    <DialogHeader className='flex items-center justify-between '>
                        <DialogTitle className="text-important">{complaintData ? `# ${complaintData?.complaint_code}` : "Complain"} </DialogTitle>
                        <div className="flex items-center justify-center gap-5">
                            {complaintData ? <span
                                className={`text-sm font-medium ${statusColor}`}
                            >
                                {complaintData?.status || "-"}
                            </span> : ''}


                            <DialogPrimitive.Close className=" rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                                <X className="h-4 w-4" />
                                <span className="sr-only">Close</span>
                            </DialogPrimitive.Close>
                        </div>

                    </DialogHeader>


                    <StatusHandler
                        isLoading={isLoadingViewOrder}
                        error={errorViewOrder}
                        loadingMessage="Loading complaint"
                        errorMessage="Error loading complaint ">
                        {complaintData ?
                            <IsDataComplaint complaintData={complaintData} setOpen={setOpen} orderId={orderId} apiBaseUrl={apiBaseUrl} token={token} refetchViewOrder={refetchViewOrder} setShowDialog={setShowDialog}   pendingComplaintStatus={pendingComplaintStatus}
  setPendingComplaintStatus={setPendingComplaintStatus}
  handleChangeStatus={handleChangeStatus} />
                            :
                            <FormComplain
                                onSubmit={handleSubmit(onSubmit)}
                                selectedComplaint={selectedComplaint}
                                handleComplaintChange={handleComplaintChange}
                                register={register}
                                errors={errors}
                                titleOtherText={titleOtherText}
                                descText={descText}
                                loading={loading}

                            />
                        }
                    </StatusHandler>
                </DialogContent>
            </Dialog>


        )
    }

export default ComplaneOrder