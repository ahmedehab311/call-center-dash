"use client";

import React from "react";

export default function ReceiptSummary({ summary, compact = true }) {
  const data = summary || {};

  const labelClass = compact ? "font-semibold w-24 text-[12px]" : "font-semibold w-28";
  const valueClass = compact ? "text-[12px]" : "text-sm";
  const gap = compact ? "gap-2" : "gap-4";
  const gridGap = compact ? "gap-3 my-3" : "gap-6 my-4";

  const payment =
    data?.payment_method === 1 || data?.payment_method === "1" ? "Cash" :
    data?.payment_method === 2 || data?.payment_method === "2" ? "Visa" :
    (data?.payment_method || "-");

  const money = (v) => {
    const n = Number(v ?? 0);
    return Number.isFinite(n) ? n.toFixed(2) : "0.00";
  };

  return (
    <div className={`grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] ${gridGap} mx-2 justify-items-center`}>
      <div className={`flex flex-col ${gap} mr-4`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
          <span className={labelClass}>Payment type:</span>
          <span className={valueClass}>{payment}</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
          <span className={labelClass}>Notes:</span>
          <span className={valueClass}>{data?.notes || "-"}</span>
        </div>
      </div>

      <div className={`flex flex-col ${gap}`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
          <span className={labelClass}>Delivery fees:</span>
          <span className={valueClass}>{money(data?.delivery_fees)}</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
          <span className={labelClass}>Sub Total:</span>
          <span className={valueClass}>{money(data?.sub_total)}</span>
        </div>
      </div>

      <div className={`flex flex-col ${gap} 2xl:ml-4`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
          <span className={labelClass}>Tax fees:</span>
          <span className={valueClass}>{money(data?.tax_fees)}</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
          <span className={labelClass}>Total Amount:</span>
          <span className={valueClass}>{money(data?.total)}</span>
        </div>
      </div>
    </div>
  );
}
