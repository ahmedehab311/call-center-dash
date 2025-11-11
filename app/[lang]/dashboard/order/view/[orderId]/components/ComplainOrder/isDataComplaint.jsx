'use client'
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import React, { useEffect, useState } from 'react'
import { Info } from '../../components/info';
import { motion } from "framer-motion";
import { updateComplain } from './apis';
import toast from 'react-hot-toast';
import { FaSpinner } from 'react-icons/fa';
import { Textarea } from '@/components/ui/textarea';
    function IsDataComplaint({ apiBaseUrl, token, complaintData, setOpen, refetchViewOrder, setShowDialog ,refetchcomplaintsData }) {
        const [inputValue, setInputValue] = useState("");
        const [complaintId, setComplaintId] = useState(null);
        const [error, setError] = useState("");
        const [loading, setLoading] = useState(false)
        console.log("inputValue",inputValue);
        
        useEffect(() => {
            setComplaintId(complaintData?.id || null);
        }, [complaintData])

        const handleSubmit = async (e) => {
            e.preventDefault();
            if (inputValue.trim() === "") {
                setError("Reply field is required");
                setLoading(false);
                return;
            }
            setLoading(true)

            try {
                const response = await updateComplain(token, apiBaseUrl, complaintId, inputValue);
                if (response.status === 200) {
                    if (setOpen) setOpen(false);
                    document.querySelector('[data-state="open"] button[data-close]')?.click();

                    setShowDialog(false);
                    // refetchcomplaintsData()
                    // refetchViewOrder();
                    if (refetchcomplaintsData) refetchcomplaintsData();
                    if (refetchViewOrder) refetchViewOrder();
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
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div className="border rounded-xl bg-gray-200 dark:bg-card shadow-sm overflow-hidden">
                    <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-300 dark:divide-border">

                        <div className="p-5 space-y-4">
                            <Info label={complaintData?.subject} value={complaintData?.reason} />
                            <Info label="Opened By" value={complaintData?.opened_by} />
                            <Info label="Created" value={complaintData?.created_at} />
                            <Info label="solved date" value={complaintData?.updated_at} />
                        </div>

                        <div className="p-5 space-y-4 text-right">
                            <Info label="Description" value={complaintData?.description} />
                            <Info label="reply" value={complaintData?.reply} />

                        </div>
                    </div>
                    {complaintData?.status === "open" && (
                        <div className="border-t border-gray-300 dark:border-border p-4 bg-muted/30">

                            <form onSubmit={handleSubmit} className="flex gap-2 items-center">
                                <Textarea
                                    name="reply"
                                    type="text"
                                    value={inputValue}
                                    onChange={(e) => {
                                        setInputValue(e.target.value);
                                        if (error) setError("");
                                    }}
                                    placeholder="Type your reply here..."
                                    required
                                    // aria-invalid={!!error}
                                    // aria-describedby={error ? "reply-error" : undefined}
                                    error={!!error}
                                    errorMessage={error}
                                />

                                <Button type="submit" color="success" className="capitalize s min-w-[80px]">
                                    {
                                        loading ?
                                            <FaSpinner className="animate-spin" /> : "send reply"

                                    }
                                </Button>
                                {/* <Button color="success" type="submit">Solved</Button> */}
                            </form>
                        </div>
                    )}

                </div>
            </motion.div>


        )
    }

export default IsDataComplaint