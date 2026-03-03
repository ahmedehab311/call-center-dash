import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Copy, Shield, Check } from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";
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
  useEffect(() => {
    if (u.open && !u.revealed && inputRef.current) {
      inputRef.current.focus();
    }
  }, [u.open, u.revealed]);

  const markCopied = (logId) => {
    setCopiedState((prev) => ({ ...prev, [logId]: true }));
    setTimeout(() => {
      setCopiedState((prev) => ({ ...prev, [logId]: false }));
    }, 3000);
  };

  const fallbackCopyTextToClipboard = (text) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;

    // مهمين جدًا عشان iOS/Safari
    textArea.setAttribute("readonly", "");
    textArea.style.position = "fixed";
    textArea.style.top = "0";
    textArea.style.left = "0";
    textArea.style.opacity = "0";
    textArea.style.pointerEvents = "none";

    document.body.appendChild(textArea);

    // iOS fix
    textArea.focus();
    textArea.select();
    try {
      textArea.setSelectionRange(0, text.length);
    } catch {}

    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }

    document.body.removeChild(textArea);
    return ok;
  };

  const copyText = async (txt, logId) => {
    if (!txt) return;

    // 1) حاول Clipboard API
    try {
      if (navigator.clipboard?.writeText && window.isSecureContext) {
        await navigator.clipboard.writeText(txt);
        markCopied(logId);
        return;
      }
    } catch {
      // هنكمل fallback
    }

    // 2) fallback
    const ok = fallbackCopyTextToClipboard(txt);
    if (ok) {
      markCopied(logId);
    } else {
      toast?.error?.("Failed to copy URL");
    }
  };
    return (
        <>
            {hasUrl && (
                <div className="mt-2">
                    <button
                        type="button"
                        onClick={() => toggleUrlOpen(log.id)}
                        className="inline-flex items-center justify-center gap-1 text-xs"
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
                                        <span className="text-xs text-red-500">{u.error}</span>
                                    )}
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 min-w-0">
                                    <Link
                                        href={log.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-xs hover:underline truncate min-w-0"
                                        title={log.url}
                                    >
                                        {log.url}
                                    </Link>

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