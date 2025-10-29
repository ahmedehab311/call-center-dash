'use client'
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import React, { useState } from 'react'

function IsDataComplaint({ complaintData,setOpen }) {

    const [inputValue, setInputValue] = useState("");
    const [error, setError] = useState("");

    const handleSend = () => {
        console.log("تم الإرسال:", inputValue);
        setInputValue("");
        setError("");
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (inputValue.trim() === "") {
            setError("Reply field is required");
            return;
        }
        setOpen(false)
        setError("");
        handleSend();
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


            <form onSubmit={handleSubmit} className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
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
                    <Button type="submit">
                        SOLVED
                    </Button>
                </div>

                {error && (
                    <p id="reply-error" className="text-red-500 text-sm mt-1">
                        {error}
                    </p>
                )}
            </form>

        </div>
    )
}

export default IsDataComplaint