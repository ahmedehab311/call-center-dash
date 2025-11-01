'use client'
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import React, { useEffect, useState } from 'react'
import { Info } from '../../components/info';
import { motion } from "framer-motion";
import { updateComplain } from './apis';
import toast from 'react-hot-toast';
function IsDataComplaint({ apiBaseUrl, token, complaintData, setOpen, orderId }) {
    const [inputValue, setInputValue] = useState("");
    const [complaintId, setComplaintId] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false)
    useEffect(() => {
        setComplaintId(complaintData?.id || null);
    }, [complaintData])
    console.log("inputValue", inputValue);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (inputValue.trim() === "") {
            setError("Reply field is required");
            return;
        }

        try {

            const response = await updateComplain(token, apiBaseUrl, complaintId, orderId,inputValue);

            if (response.status === 200) {
                setOpen(false);
                toast.success("Complaint updated Successfully");
                setInputValue("");
                setError("");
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
        // <div className="flex flex-col gap-4 ">
        //     <div className="border p-3 rounded-lg ">
        //         <div className='flex justify-between items-center'>
        //             <div>
        //                 <div className='mb-4'>
        //                     <h2 className="text-lg font-semibold text-important ">Subject</h2>
        //                     <p>{complaintData?.subject || "No subject available"}</p>
        //                 </div>
        //                 <div className='mb-4'>
        //                     <h2 className="text-lg font-semibold text-important">Case id</h2>
        //                     <p>{complaintData?.case_id || ""}</p>
        //                 </div>
        //                 <div className=''>
        //                     <h2 className="text-lg font-semibold text-important">Created</h2>
        //                     <p>{complaintData?.created_at || ""}</p>
        //                 </div>
        //             </div>
        //             <div className="w-[1px] bg-[hsl(var(--border)_/_var(--tw-border-opacity,1))] mx-6" style={{ alignSelf: "stretch" }}></div>


        //             <div>
        //                 <div className='mb-4'>
        //                     <h2 className="text-lg font-semibold text-important">description</h2>
        //                     <p>{complaintData?.description || ""}</p>
        //                 </div>
        //                 <div className='mb-4'>
        //                     <h2 className="text-lg font-semibold text-important">opened by</h2>
        //                     <p>{complaintData?.opened || ""}</p>
        //                 </div>
        //                 <div className=''>
        //                     <h2 className="text-lg font-semibold text-important">Status</h2>
        //                     <p>{complaintData?.status || ""}</p>
        //                 </div>
        //             </div>
        //         </div>
        //     </div>


        //     <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        //         <div className="flex items-center gap-2">
        //             <Input
        //                 name="reply"
        //                 type="text"
        //                 value={inputValue}
        //                 onChange={(e) => {
        //                     setInputValue(e.target.value);
        //                     if (error) setError("");
        //                 }}
        //                 placeholder="Type your reply here..."
        //                 required
        //                 aria-invalid={!!error}
        //                 aria-describedby={error ? "reply-error" : undefined}
        //             />
        //             <Button type="submit">
        //                 SOLVED
        //             </Button>
        //         </div>

        //         {error && (
        //             <p id="reply-error" className="text-red-500 text-sm mt-1">
        //                 {error}
        //             </p>
        //         )}
        //     </form>

        // </div>
        // <motion.div
        //     initial={{ opacity: 0, y: 15 }}
        //     animate={{ opacity: 1, y: 0 }}
        //     transition={{ duration: 0.4 }}
        // >

        //     <div className="border rounded-xl bg-white dark:bg-card shadow-sm overflow-hidden">
        //         <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
        //             {/* يسار */}
        //             <div className="p-5 space-y-4">
        //                 <Info label="Subject" value={complaintData?.subject} />
        //                 <Info label="Case ID" value={complaintData?.case_id} />
        //                 <Info label="Created" value={complaintData?.created_at} />
        //             </div>
        //             {/* يمين */}
        //             <div className="p-5 space-y-4 text-right">
        //                 <Info label="Description" value={complaintData?.description} />
        //                 <Info label="Opened By" value={complaintData?.opened} />

        //                 <Info label="Status" value={complaintData?.status} />
        //             </div>
        //         </div>

        //         <div className="border-t p-4 bg-muted/30">
        //             <form onSubmit={handleSubmit} className="flex gap-2">
        //                 <Input
        //                     value={inputValue}
        //                     onChange={(e) => setInputValue(e.target.value)}
        //                     placeholder="Type your reply..."
        //                 />
        //                 <Button type="submit">Solved</Button>
        //             </form>
        //         </div>
        //     </div>
        // </motion.div>
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
        >
            <div className="border rounded-xl bg-gray-200 dark:bg-card shadow-sm overflow-hidden">
                {/* <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border"> */}
                <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-300 dark:divide-border">

                    <div className="p-5 space-y-4">
                        <Info label="Subject" value={complaintData?.subject} />
                        <Info label="Case ID" value={complaintData?.case_id} />
                        <Info label="Created" value={complaintData?.created_at} />
                    </div>


                    <div className="p-5 space-y-4 text-right">
                        <Info align="right" label="Description" value={complaintData?.description} />
                        <Info align="right" label="Opened By" value={complaintData?.opened} />
                        <Info align="right" label="Status" value={complaintData?.status} />
                    </div>
                </div>

                {/* <div className="border-t p-4 bg-muted/30"> */}
                <div className="border-t border-gray-300 dark:border-border p-4 bg-muted/30">

                    <form onSubmit={handleSubmit} className="flex gap-2">
                        <Input
                            name="reply"
                            type="text"
                            value={inputValue}
                            onChange={(e) => {
                                setInputValue(e.target.value);
                                if (error) setError("");
                            }}
                            placeholder="Type your reply here..."
                            required
                            aria-invalid={!!error}
                            aria-describedby={error ? "reply-error" : undefined}
                        />
                        <Button color="success" type="submit">Solved</Button>
                    </form>
                </div>
            </div>
        </motion.div>


    )
}

export default IsDataComplaint