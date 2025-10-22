'use client'
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import React, { useState } from 'react'

function IsDataComplaint() {
    const [inputValue, setInputValue] = useState("");
    const [subject, setSubject] = useState("Network Issue");

    const handleSend = () => {
        if (inputValue.trim() === "") return;
        console.log("تم الإرسال:", inputValue);

        setInputValue("");
    };
    return (
        <div className="flex flex-col gap-4 p-4">
            <div className="border p-3 rounded-lg ">
                <h2 className="text-lg font-semibold mb-2">Subject:</h2>
                <p>{"No subject available"}</p>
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