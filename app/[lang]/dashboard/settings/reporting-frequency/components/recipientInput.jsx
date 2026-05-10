import { X } from "lucide-react";
import { useState } from "react";

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export default function RecipientInput({
    recipients,
    setRecipients,
    references = [],
}) {
    const [value, setValue] = useState("");
    const [error, setError] = useState("");

    function addRecipient(email = value) {
        const nextValue = email.trim().toLowerCase();

        setError("");

        if (!nextValue) return;

        if (!isValidEmail(nextValue)) {
            setError("Please enter a valid email address");
            return;
        }

        if (recipients.length >= 10) {
            setError("You have reached the maximum of 10 emails");
            return;
        }

        if (recipients.includes(nextValue)) {
            setError("This email is already added");
            return;
        }

        setRecipients((prev) => [...prev, nextValue]);
        setValue("");
    }

    function removeRecipient(recipient) {
        setRecipients((prev) => prev.filter((item) => item !== recipient));
    }

    return (
        <div className="space-y-3">
            {references.length > 0 && (
                <div className="rounded-lg border border-slate-700 bg-[#1b2638] p-3">
                    <p className="mb-2 text-xs font-bold text-slate-400">
                        Previous recipients
                    </p>

                    <div className="flex flex-wrap gap-2">
                        {references.map((item) => (
                            <button
                                key={`${item.frequency}-${item.email}`}
                                type="button"
                                onClick={() => addRecipient(item.email)}
                                className="rounded-md border border-orange-500/40 px-2.5 py-1.5 text-xs text-orange-400 hover:bg-orange-500 hover:text-black"
                            >
                                {item.email}
                                <span className="ml-1 text-[10px] opacity-70">
                                    ({item.frequency})
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div
                className={[
                    "rounded-lg border bg-[#1b2638] p-3",
                    error ? "border-red-500" : "border-slate-700",
                ].join(" ")}
            >
                <div className="flex flex-wrap gap-2">
                    {recipients.map((recipient) => (
                        <span
                            key={recipient}
                            className="flex items-center gap-2 rounded-md bg-orange-500 px-3 py-1.5 text-xs font-bold text-black"
                        >
                            {recipient}
                            <button type="button" onClick={() => removeRecipient(recipient)}>
                                <X className="h-3 w-3" />
                            </button>
                        </span>
                    ))}

                    <input
                        type="email"
                        value={value}
                        onChange={(e) => {
                            setValue(e.target.value);
                            if (error) setError("");
                        }}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                addRecipient();
                            }
                        }}
                        // onBlur={() => {  
                        //     if (value.trim()) addRecipient();
                        // }}
                        placeholder="Type email then press Enter"
                        className="min-w-[180px] flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-400"
                    />
                </div>
            </div>

            {error && <p className="text-xs font-medium text-red-400">{error}</p>}
        </div>
    );
}