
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
function ComplaneOrder({ orderorderId }) {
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
        },
    });
    const { theme, color } = useThemeColor();
    const [open, setOpen] = useState(false);
    const [isDataComplaint, setIsDataComplaint] = useState(true);
    // const [isDataComplaint, setIsDataComplaint] = useState(false);
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [otherText, setOtherText] = useState("");

    const handleComplaintChange = (option) => {
        const selected = { id: option.value, label: option.label };
        setSelectedComplaint(selected);
        setValue("complaint", selected);
    };

    const onSubmit = (data) => {
        const complaintText = data.complaint.label === 'Other' ? data.otherText : data.complaint.label

        const payload = {
            orderId: orderorderId,
            complaint: complaintText
        }

        console.log("Final Payload:", payload);
        setOpen(false);
        toast.success("Complaint Submitted")
        setOtherText("");
        setSelectedComplaint(null);
        reset();
    };

    return (

        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className={`mt-2 capitalize ${isDataComplaint ? "bg-red-600 hover:bg-red-500" : ""}`} >{isDataComplaint ? "view Complain" : "Complain"}</Button>
            </DialogTrigger>

            <DialogContent hiddenCloseIcon={true} size="spical" className="p-6 rounded-2xl flex flex-col gap-4" onOpenAutoFocus={(e) => { e.preventDefault() }}>
                <DialogHeader className='flex items-center justify-between '>
                    <DialogTitle className="text-important">Complaint</DialogTitle>
                    <DialogPrimitive.Close className=" rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                        <X className="h-4 w-4" />
                        <span className="sr-only">Close</span>
                    </DialogPrimitive.Close>

                </DialogHeader>


                <StatusHandler>
                    {isDataComplaint ? <IsDataComplaint /> :
                        <FormComplain
                            onSubmit={handleSubmit(onSubmit)}
                            selectedComplaint={selectedComplaint}
                            handleComplaintChange={handleComplaintChange}
                            register={register}
                            errors={errors}
                            otherText={otherText}
                        />
                    }
                </StatusHandler>
            </DialogContent>
        </Dialog>


    )
}

export default ComplaneOrder