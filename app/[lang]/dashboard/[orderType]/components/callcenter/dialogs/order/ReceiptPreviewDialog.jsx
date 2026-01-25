"use client";

import React, { useEffect, useRef, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import ReceiptCartTable from "./ReceiptCartTable";
import ReceiptSummary from "./ReceiptSummary";

function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
}

export default function ReceiptPreviewDialogCreate({
    open,
    onOpenChange,
    cartItems = [],
    summary,
    title = "Receipt Preview",
}) {
    const containerRef = useRef(null);
    const contentRef = useRef(null);
    const [scale, setScale] = useState(1);

    const DEFAULT_TARGET_SCALE = 0.92;

    useEffect(() => {
        if (!open) return;

        let raf = 0;
        let didSetOnce = false;

        const calc = () => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                const container = containerRef.current;
                const content = contentRef.current;

                if (!(container instanceof Element)) return;
                if (!(content instanceof Element)) return;

                const cw = container.clientWidth;
                const ch = container.clientHeight;

                const rawW = content.scrollWidth;
                const rawH = content.scrollHeight;

                if (!cw || !ch || !rawW || !rawH) return;

                const pad = 16;
                const targetW = Math.max(1, cw - pad);
                const targetH = Math.max(1, ch - pad);

                const fit = Math.min(targetW / rawW, targetH / rawH, 1);

                let preferred = Math.min(fit, DEFAULT_TARGET_SCALE);

                const itemCount = cartItems?.length || 0;
                if (itemCount > 20) preferred = Math.min(preferred, 0.85);
                else if (itemCount > 12) preferred = Math.min(preferred, 0.90);

                const next = clamp(Math.min(fit, preferred), 0.60, 1);

                setScale((prev) => {
                    if (!didSetOnce) {
                        didSetOnce = true;
                        return next;
                    }

                    if (next < prev) return next;

                    return prev;
                });
            });
        };

        const t1 = setTimeout(calc, 0);
        const t2 = setTimeout(calc, 80);

        const ro = new ResizeObserver(calc);
        if (containerRef.current instanceof Element) ro.observe(containerRef.current);
        if (contentRef.current instanceof Element) ro.observe(contentRef.current);

        window.addEventListener("resize", calc);

        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
            cancelAnimationFrame(raf);
            ro.disconnect();
            window.removeEventListener("resize", calc);
        };
    }, [open, cartItems, summary]);


    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="p-0 max-w-[980px] w-[96vw] overflow-hidden max-h-none" size="xl">
                <DialogHeader className="px-4 pt-4 pb-1">
                    <DialogTitle className="text-base">{title}</DialogTitle>
                </DialogHeader>

                <div
                    ref={containerRef}
                    className="px-4 pb-4"
                    style={{ height: "calc(90vh - 70px)", overflow: "hidden" }}
                >
                    <div className="w-full h-full flex items-start justify-center">
                        <div
                            style={{
                                transform: `scale(${scale})`,
                                transformOrigin: "top center",
                                width: "max-content",
                            }}
                        >
                            <div
                                ref={contentRef}
                                className="rounded-lg border bg-white dark:bg-background p-3"
                            >
                                <ReceiptCartTable cartItems={cartItems} compact={scale < 0.9} />
                                <ReceiptSummary summary={summary} compact={true} />
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>

        </Dialog>
    );
}
