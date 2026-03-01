import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Copy, Shield, Check } from "lucide-react";
import toast from "react-hot-toast";
export function UrlCompact({
    log,
    u,
    toggleUrlOpen,
    setUrlPass,
    unlockUrl,
}) {
    const [copiedState, setCopiedState] = useState(() => ({}));
    const inputRef = useRef(null);
    const hasUrl = !!log?.url;

    useEffect(() => {
        if (u.open && !u.revealed && inputRef.current) {
            inputRef.current.focus();
        }
    }, [u.open, u.revealed]);  
    const copyText = async (txt, logId) => {
        try {
            await navigator.clipboard.writeText(txt);
            setCopiedState((prev) => ({ ...prev, [logId]: true }));
            setTimeout(() => {
                setCopiedState((prev) => ({ ...prev, [logId]: false }));
            }, 3000);
        } catch (err) {
            toast.error("Failed to copy URL");
        }

    };
    return (
        <>
            {hasUrl && (
                <div className="mt-2">
                    <button
                        type="button"
                        onClick={() => toggleUrlOpen(log.id)}
                        className="inline-flex items-center gap-2 text-xs"
                    >
                        <Shield className="h-4 w-4" />
                        {u.open ? "Hide URL" : "Show URL"}
                    </button>

                    {u.open && (
                        <div className="mt-2 rounded-lg border border-slate-700/40 p-2">
                            {!u.revealed ? (
                                <div className="flex flex-wrap items-center gap-2">
                                    <Input
                                        ref={inputRef}
                                        value={u.pass}
                                        onChange={(e) => setUrlPass(log.id, e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                unlockUrl(log.id);
                                            }
                                        }}
                                        placeholder="Enter Password"
                                        className="h-8 w-40"
                                    />

                                    <Button
                                        size="sm"
                                        className="h-8 px-3 bg-slate-800/70 hover:bg-slate-800 text-xs"
                                        onClick={() => unlockUrl(log.id)}
                                    >
                                        Unlock
                                    </Button>

                                    {u.error && (
                                        <span className="text-xs text-rose-300">{u.error}</span>
                                    )}
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 min-w-0">
                                    <a
                                        href={log.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-xs hover:underline truncate min-w-0"
                                        title={log.url}
                                    >
                                        {log.url}
                                    </a>

                                    <button
                                        className="h-7 w-7 p-0"
                                        onClick={() => copyText(log.url, log.id)}
                                    >
                                        {copiedState?.[log.id] ? (
                                            <Check className="h-4 w-4" />
                                        ) : (
                                            <Copy className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </>
    );
}

export default UrlCompact