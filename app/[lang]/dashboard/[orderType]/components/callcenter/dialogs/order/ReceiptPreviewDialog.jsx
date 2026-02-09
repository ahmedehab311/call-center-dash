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
  OrderDetailsItem = [],
  OrderDetails,
  loadingOrders
}) {
  const containerRef = useRef(null);
  const contentRef = useRef(null);
  const [scale, setScale] = useState(1);

  const MAX_DIALOG_VH = 90;
  const BOTTOM_SAFE_PX = 10;

  useEffect(() => {
    if (!open) return;

    let raf = 0;

    const calc = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const container = containerRef.current;
        const content = contentRef.current; 
        if (!(container instanceof Element)) return;
        if (!(content instanceof Element)) return;

        const cw = container.clientWidth;

        const rawW = content.scrollWidth;
        const rawH = content.scrollHeight;
        if (!cw || !rawW || !rawH) return;

        const pad = 16;

        const availableH =
          Math.floor(window.innerHeight * (MAX_DIALOG_VH / 100)) - 24 - BOTTOM_SAFE_PX;

        const targetW = Math.max(1, cw - pad);
        const targetH = Math.max(1, availableH - pad);

        const fit = Math.min(targetW / rawW, targetH / rawH, 1);

        const next = clamp(fit, 0.45, 1);

        setScale(next);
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
  }, [open, OrderDetailsItem, OrderDetails]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hiddenCloseIcon
        autoSize
        className="p-0 sm:max-w-[850px] w-[88vw] overflow-hidden px-2 pt-4 p" b-
        style={{ maxHeight: `${MAX_DIALOG_VH}vh` }}
      >
        <div
          ref={containerRef}
          className="w-full overflow-hidden"
          style={{
            height: "auto",
            maxHeight: `calc(${MAX_DIALOG_VH}vh - 24px - ${BOTTOM_SAFE_PX}px)`,
          }}
        >
          <div className="w-full flex items-center justify-center">
            <div
              style={{
                transform: `scale(${scale})`,
                transformOrigin: "top center",
                width: "max-content",
              }}
            >
              <div
                ref={contentRef}
                className="rounded-lg bg-white dark:bg-background p-3"
              >
                <div className="flex justify-between items-center gap-2 p-2 border rounded-md mb-2">
                  {OrderDetails?.check_id && (
                    <p className="text-md font-semibold">Check: #{OrderDetails?.check_id}</p>
                  )}
                  <p className="text-md font-semibold">Name: {OrderDetails?.user?.name || ""}</p>
                  <p className="text-md font-semibold">Phone: {OrderDetails?.user_data?.phone || ""}</p>
                </div>
                <ReceiptCartTable OrderDetailsItem={OrderDetailsItem} compact={scale < 0.9} />
                <ReceiptSummary OrderDetails={OrderDetails} compact={scale < 0.9} />
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
