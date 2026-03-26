"use client";
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Lock, Unlock, EyeOff, Clock } from "lucide-react";
import AuditLogSkeleton from "./auditLogSkeleton";
import { UrlCompact } from "./components/uRLCompact";
import AuditHeader from "./components/auditHeader";
import AgentNameByUserId from "./components/agentNameByUserId";
export default function OrderAuditLogsCardRQ({
    orderAudit,
    isLoadingOrderAudit,
    errorOrderAudit, token,
    apiBaseUrl,
}) {

    const logs = Array.isArray(orderAudit) ? orderAudit : [];
    const [userReveal, setUserReveal] = React.useState(() => ({}));
    const [urlState, setUrlState] = React.useState(() => ({}));

    const formatDate = (v) => (v ? String(v) : "-");
    const badgeClass = (event) => {
        const e = (event || "").toLowerCase();
        if (e === "created") return "bg-emerald-500/15  border-emerald-500/20";
        if (e === "updated") return "bg-sky-500/15  border-sky-500/20";
        if (e === "deleted") return "bg-rose-500/15 border-rose-500/20";
        return "bg-zinc-500/15 text-zinc-200 border-zinc-500/20";
    };

    const prettyKey = (k) => {
        if (!k) return "";
        return String(k).replace(/_/g, " ");
    };

    const prettyValue = (val) => {
        if (val === null || val === undefined || val === "") return null;

        if (typeof val === "boolean") return val ? "true" : "false";
        if (typeof val === "number") return String(val);

        if (typeof val === "string") return val.replace(/_/g, " ");

        if (typeof val === "object") {
            if (Array.isArray(val)) return `Array(${val.length})`;
            return "Object";
        }

        return String(val);
    };

    const toPairs = (obj) => {
        if (!obj || typeof obj !== "object" || Array.isArray(obj)) return [];

        return Object.entries(obj).filter(([_, v]) => !(v === null || v === undefined || v === ""));
    };
    const handleUnlockUser = async (userId) => {
        if (!userId) return;

        setUserReveal((prev) => ({
            ...prev,
            [userId]: { ...(prev[userId] || {}), loading: true },
        }));

        try {
            await new Promise((r) => setTimeout(r, 500));
            const info = { name: "Demo User", phone: "01xxxxxxxxx" };

            setUserReveal((prev) => ({
                ...prev,
                [userId]: { revealed: true, loading: false, info },
            }));
        } catch {
            setUserReveal((prev) => ({
                ...prev,
                [userId]: { ...(prev[userId] || {}), loading: false },
            }));
        }
    };

    const toggleUserBlur = (userId) => {
        setUserReveal((prev) => {
            const cur = prev[userId] || { revealed: false, loading: false, info: null };
            return { ...prev, [userId]: { ...cur, revealed: !cur.revealed } };
        });
    };

    const toggleUrlOpen = (logId) => {
        setUrlState((prev) => {
            const cur = prev[logId] || { open: false, pass: "", revealed: false, error: "" };

            if (cur.open) {
                return {
                    ...prev,
                    [logId]: { open: false, pass: "", revealed: false, error: "" },
                };
            }
            return {
                ...prev,
                [logId]: { ...cur, open: true, error: "" },
            };
        });
    };

    const setUrlPass = (logId, pass) => {
        setUrlState((prev) => ({
            ...prev,
            [logId]: { ...(prev[logId] || {}), pass, error: "" },
        }));
    };
    const startRevealUser = (revealKey) => {
        if (!revealKey) return;

        setUserReveal((prev) => {
            const current = prev[revealKey] || {};

            if (current.loading || current.revealed) return prev;

            return {
                ...prev,
                [revealKey]: {
                    ...current,
                    requested: true,
                    loading: true,
                    revealed: false,
                    name: "",
                    error: "",
                },
            };
        });
    };

    const setUserLoading = (revealKey, loading) => {
        setUserReveal((prev) => ({
            ...prev,
            [revealKey]: {
                ...(prev[revealKey] || {}),
                loading,
            },
        }));
    };
    const setUserLoaded = (revealKey, name) => {
        setUserReveal((prev) => ({
            ...prev,
            [revealKey]: {
                ...(prev[revealKey] || {}),
                loading: false,
                revealed: true,
                requested: true,
                name,
                error: "",
            },
        }));
    };

    const setUserError = (revealKey) => {
        setUserReveal((prev) => ({
            ...prev,
            [revealKey]: {
                ...(prev[revealKey] || {}),
                loading: false,
                revealed: false,
                requested: false,
                error: "Failed to load",
            },
        }));
    };
    const unlockUrl = (logId) => {
        const pass = urlState?.[logId]?.pass || "";
        // if (pass !== "1234") {
        if (pass !== "coder@P@ssw0rd") {
            setUrlState((prev) => ({
                ...prev,
                [logId]: { ...(prev[logId] || {}), revealed: false, error: "Wrong password" },
            }));
            return;
        }
        setUrlState((prev) => ({
            ...prev,
            [logId]: { ...(prev[logId] || {}), revealed: true, error: "" },
        }));
    };


    return (
        <Card className=" shadow-sm rounded-2xl py-2">
            <AuditHeader orderAudit={orderAudit} logs={logs} formatDate={formatDate} />

            <CardContent className="space-y-3 px-4">
                {isLoadingOrderAudit && (
                    <>
                        <AuditLogSkeleton />
                        <AuditLogSkeleton />
                        <AuditLogSkeleton />
                    </>
                )}

                {!isLoadingOrderAudit && errorOrderAudit && (
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200/90">
                        Error loading logs
                    </div>
                )}

                {!isLoadingOrderAudit && !errorOrderAudit && orderAudit && logs.length === 0 && (
                    <div className="text-sm text-slate-300/70">No logs</div>
                )}
                {!isLoadingOrderAudit &&
                    !errorOrderAudit &&
                    logs.map((log) => {
                        const userId = log?.user_id;
                        // const userState = userReveal?.[userId] || { revealed: false, loading: false, info: null };
                        const revealKey = log?.id;

                        const userState = userReveal?.[revealKey] || {
                            requested: false,
                            revealed: false,
                            loading: false,
                            name: "",
                            error: "",
                        };

                        const oldPairs = toPairs(log?.old_values);
                        const newPairs = toPairs(log?.new_values);

                        const showOld = oldPairs.length > 0;
                        const showNew = newPairs.length > 0;

                        const u = urlState?.[log?.id] || { open: false, pass: "", revealed: false, error: "" };

                        return (
                            <div
                                key={log?.id}
                                className="rounded-xl border border-slate-200 bg-white dark:border-slate-700/40 dark:bg-slate-950/25 p-3"
                            >

                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badgeClass(log?.event)}`}>
                                            {log?.event || "event"}
                                        </span>
                                    </div>

                                    <div className="text-[11px]  inline-flex items-center gap-1">
                                        <Clock className="h-3.5 w-3.5" />
                                        {formatDate(log?.created_at)}
                                    </div>
                                </div>

                                {userId ? (
                                    <div className="mt-2 text-xs">
                                        <div className="flex w-full items-center gap-2">
                                            <div className="flex items-center gap-1 min-w-0">
                                                <span>Action By:</span>

                                                <span className={userState.revealed ? "" : "blur-sm select-none"}>
                                                    {userState.revealed ? userState.name : userId}
                                                </span>

                                                {userState.loading && (
                                                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-current animate-bounce [animation-delay:-0.3s]" />
                                                        <span className="h-1.5 w-1.5 rounded-full bg-current animate-bounce [animation-delay:-0.15s]" />
                                                        <span className="h-1.5 w-1.5 rounded-full bg-current animate-bounce" />
                                                    </span>
                                                )}
                                            </div>

                                            {!userState.revealed && (
                                                <button
                                                    type="button"
                                                    className="h-7 w-7 p-0 inline-flex items-center justify-center"
                                                    onClick={() => startRevealUser(revealKey)}
                                                    disabled={userState.loading}
                                                    title="Unlock"
                                                >
                                                    <Lock className="h-4 w-4 text-gray-500 dark:text-gray-300" />
                                                </button>
                                            )}

                                            {userState.revealed && (
                                                <span
                                                    className="h-7 w-7 inline-flex items-center justify-center"
                                                    title="Loaded"
                                                >
                                                    <Unlock className="h-4 w-4 text-emerald-500" />
                                                </span>
                                            )}
                                        </div>

                                        {userState.requested && !userState.revealed && (
                                            <AgentNameByUserId
                                                key={revealKey}
                                                token={token}
                                                apiBaseUrl={apiBaseUrl}
                                                userId={userId}
                                                onLoadingChange={(loading) => setUserLoading(revealKey, loading)}
                                                onLoaded={(name) => setUserLoaded(revealKey, name)}
                                                onError={() => setUserError(revealKey)}
                                            />
                                        )}

                                        {userState.error && (
                                            <div className="mt-1 text-[10px] text-rose-400">
                                                {userState.error}
                                            </div>
                                        )}
                                    </div>
                                ) : null}
                                {(showOld || showNew) && <Separator className="my-2 bg-slate-700/40" />}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {!showOld && showNew ? <div className="hidden md:block" /> : null}

                                    {showOld && (
                                        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2">
                                            <div className="text-[11px]  mb-1">Old</div>
                                            <div className="max-h-28 overflow-auto space-y-1 pr-1">
                                                {oldPairs.map(([k, v]) => {
                                                    const pv = prettyValue(v);
                                                    if (pv === null) return null;

                                                    return (
                                                        <div key={k} className="flex items-start justify-between gap-2 text-xs">
                                                            <span className="truncate">{prettyKey(k)}</span>
                                                            <span className="text-right break-words max-w-[60%]">{pv}</span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    {showNew && (
                                        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2">
                                            <div className="text-[11px]  mb-1">New</div>
                                            <div className="max-h-28 overflow-auto space-y-1 pr-1">
                                                {newPairs.map(([k, v]) => {
                                                    const pv = prettyValue(v);
                                                    if (pv === null) return null; // احتياط

                                                    return (
                                                        <div key={k} className="flex items-start justify-between gap-2 text-xs">
                                                            <span className="truncate">{prettyKey(k)}</span>
                                                            <span className="text-right break-words max-w-[60%]">{pv}</span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <UrlCompact log={log} u={u} toggleUrlOpen={toggleUrlOpen} setUrlPass={setUrlPass} unlockUrl={unlockUrl} />
                            </div>
                        );
                    })}
            </CardContent>
        </Card>
    );
}