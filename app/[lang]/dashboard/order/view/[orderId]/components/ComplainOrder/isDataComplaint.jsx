'use client'
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import React, { useState } from 'react'

function IsDataComplaint({ complaintData }) {
    const [inputValue, setInputValue] = useState("");
    const [subject, setSubject] = useState("Network Issue");

    const handleSend = () => {
        if (inputValue.trim() === "") return;
        console.log("تم الإرسال:", inputValue);

        setInputValue("");
    };
    return (
        <div className="flex flex-col gap-4 ">
            <div className="border p-3 rounded-lg ">
                <div className='flex justify-between items-center'>
                    <div>
                        <div className='mb-4'>
                            <h2 className="text-lg font-semibold text-important ">Subject</h2>
                            <p>{complaintData?.subject || "No subject available"}</p>
                        </div>
                        <div className='mb-4'>
                            <h2 className="text-lg font-semibold text-important">Case id</h2>
                            <p>{complaintData?.case_id || ""}</p>
                        </div>
                        <div className=''>
                            <h2 className="text-lg font-semibold text-important">Created</h2>
                            <p>{complaintData?.created_at || ""}</p>
                        </div>
                    </div>
                 <div className="w-[1px] bg-[hsl(var(--border)_/_var(--tw-border-opacity,1))] mx-6" style={{ alignSelf: "stretch" }}></div>




                    <div>
                        <div className='mb-4'>
                            <h2 className="text-lg font-semibold text-important">description</h2>
                            <p>{complaintData?.description || ""}</p>
                        </div>
                        <div className='mb-4'>
                            <h2 className="text-lg font-semibold text-important">opened by</h2>
                            <p>{complaintData?.opened || ""}</p>
                        </div>
                        <div className=''>
                            <h2 className="text-lg font-semibold text-important">Status</h2>
                            <p>{complaintData?.status || ""}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-2">
                <Input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Type your reply here..."
                />
                <Button
                    onClick={handleSend}
                >
                    SOLVED
                </Button>
            </div>
        </div>
    )
}

export default IsDataComplaint