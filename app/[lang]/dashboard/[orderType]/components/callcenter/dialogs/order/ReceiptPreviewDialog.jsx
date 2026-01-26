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

// export default function ReceiptPreviewDialogCreate({
//     open,
//     onOpenChange,
//     cartItems = [],
//     summary,
// }) {
//     const containerRef = useRef(null);
//     const contentRef = useRef(null);
//     const [scale, setScale] = useState(1);


//     const MAX_DIALOG_VH = 90;
//     const BOTTOM_SAFE_PX = 8;
//     useEffect(() => {
//         if (!open) return;

//         let raf = 0;

//         const calc = () => {
//             cancelAnimationFrame(raf);
//             raf = requestAnimationFrame(() => {
//                 const container = containerRef.current;
//                 const content = contentRef.current;
//                 if (!(container instanceof Element)) return;
//                 if (!(content instanceof Element)) return;

//                 const cw = container.clientWidth;
//                 const ch = container.clientHeight;

//                 const rawW = content.scrollWidth;
//                 const rawH = content.scrollHeight;

//                 if (!cw || !ch || !rawW || !rawH) return;

//                 const pad = 16;
//                 const targetW = Math.max(1, cw - pad);
//                 const targetH = Math.max(1, ch - pad);

//                 const fit = Math.min(targetW / rawW, targetH / rawH, 1);

//                 const next = clamp(fit, 0.60, 1);

//                 setScale(next);
//             });
//         };

//         const t1 = setTimeout(calc, 0);
//         const t2 = setTimeout(calc, 80);

//         const ro = new ResizeObserver(calc);
//         if (containerRef.current instanceof Element) ro.observe(containerRef.current);
//         if (contentRef.current instanceof Element) ro.observe(contentRef.current);

//         window.addEventListener("resize", calc);

//         return () => {
//             clearTimeout(t1);
//             clearTimeout(t2);
//             cancelAnimationFrame(raf);
//             ro.disconnect();
//             window.removeEventListener("resize", calc);
//         };
//     }, [open, cartItems, summary]);

//     return (
//         <Dialog open={open} onOpenChange={onOpenChange}>
//             <DialogContent
//                 hiddenCloseIcon
//                 autoSize
//                 className="p-0 max-w-[960px] w-[94vw] overflow-hidden px-2 pt-4 pb-4"
//                 style={{ maxHeight: `${MAX_DIALOG_VH}vh` }}
//             >

//                 <div
//                     ref={containerRef}
//                     className="w-full overflow-hidden "
//                     style={{
//                         height: "auto",
//                         maxHeight: `calc(${MAX_DIALOG_VH}vh - 24px - ${BOTTOM_SAFE_PX}px)`,
//                     }}
//                 >
//                     <div className="w-full flex items-center justify-center ">
//                         <div
//                             style={{
//                                 transform: `scale(${scale})`,
//                                 transformOrigin: "top center",
//                                 width: "max-content",
//                             }}
//                         >
//                             <div
//                                 ref={contentRef}
//                                 className="rounded-lg  bg-white dark:bg-background p-3 "
//                             >
//                                 <ReceiptCartTable cartItems={cartItems} compact={scale < 0.9} />
//                                 <ReceiptSummary summary={summary} compact={scale < 0.9} />
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </DialogContent>
//         </Dialog>
//     );
// }
export default function ReceiptPreviewDialogCreate({
  open,
  onOpenChange,
  cartItems = [],
  summary,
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

        // ✅ اعتمد على viewport height مباشرة
        const availableH =
          Math.floor(window.innerHeight * (MAX_DIALOG_VH / 100)) - 24 - BOTTOM_SAFE_PX;

        const targetW = Math.max(1, cw - pad);
        const targetH = Math.max(1, availableH - pad);

        const fit = Math.min(targetW / rawW, targetH / rawH, 1);

        // ✅ خلي الحد الأدنى أقل عشان اللاب القصير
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
  }, [open, cartItems, summary]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hiddenCloseIcon
        autoSize
        className="p-0 max-w-[1050px] w-[94vw] overflow-hidden px-2 pt-4 p"b-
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
                <ReceiptCartTable cartItems={cartItems} compact={scale < 0.9} />
                <ReceiptSummary summary={summary} compact={scale < 0.9} />
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
