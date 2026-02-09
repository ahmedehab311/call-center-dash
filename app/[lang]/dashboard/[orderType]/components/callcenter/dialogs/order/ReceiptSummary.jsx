// "use client";

// export default function ReceiptSummary({ summary, compact = true }) {
//   const data = summary || {};

//   const labelClass = compact ? "font-semibold w-24 text-[12px]" : "font-semibold w-28";
//   const valueClass = compact ? "text-[12px]" : "text-sm";
//   const gap = compact ? "gap-2" : "gap-4";
//   const gridGap = compact ? "gap-3 my-3" : "gap-6 my-4";

//   const payment =
//     data?.payment_method === 1 || data?.payment_method === "1" ? "Cash" :
//       data?.payment_method === 2 || data?.payment_method === "2" ? "Visa" :
//         (data?.payment_method || "-");

//   const money = (v) => {
//     const n = Number(v ?? 0);
//     return Number.isFinite(n) ? n.toFixed(2) : "0.00";
//   };

//   return (
//     <div className={`grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] ${gridGap} justify-items-center`}>
//       <div className={`flex flex-col ${gap} `}>
//         <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
//           <span className={labelClass}>Payment type:</span>
//           <span className={valueClass}>{payment}</span>
//         </div>
//         <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
//           <span className={labelClass}>Notes:</span>
//           <span className={valueClass}>{data?.notes || "-"}</span>
//         </div>
//         <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
//           <span className={labelClass}>Tax fees:</span>
//           <span className={valueClass}>{money(data?.tax_fees)}</span>
//         </div>
//       </div>

//       <div className={`flex flex-col ${gap}`}>
//         <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
//           <span className={labelClass}>Delivery fees:</span>
//           <span className={valueClass}>{money(data?.delivery_fees)}</span>
//         </div>
//         <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
//           <span className={labelClass}>Sub Total:</span>
//           <span className={valueClass}>{money(data?.sub_total)}</span>
//         </div>
//         <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
//           <span className={labelClass}>Total Amount:</span>
//           <span className={valueClass}>{money(data?.total)}</span>
//         </div>
//       </div>


//     </div>
//   );
// }
"use client";

export default function ReceiptSummary({ OrderDetails, compact = true }) {
  const data = OrderDetails || {};

  const labelClass = compact ? "font-semibold w-24 text-[12px]" : "font-semibold w-28";
  const valueClass = compact ? "text-[12px]" : "text-sm";
  const gap = compact ? "gap-2" : "gap-4";
  const gridGap = compact ? "gap-3 my-3" : "gap-6 my-4";

  const payment =
    data?.payment_method === 1 || data?.payment_method === "1" ? "Cash" :
      data?.payment_method === 2 || data?.payment_method === "2" ? "Visa" :
        (data?.payment_method ?? "-");

  // ✅ يحوّل: "2 155,49" => 2155.49  |  "264,71" => 264.71  |  numbers ok
  const toNumber = (v) => {
    if (v === null || v === undefined) return 0;
    if (typeof v === "number") return Number.isFinite(v) ? v : 0;

    const s = String(v)
      .trim()
      .replace(/\s+/g, "")   // شيل المسافات
      .replace(/,/g, ".");   // حوّل comma لـ dot

    const n = Number(s);
    return Number.isFinite(n) ? n : 0;
  };

  const money = (v) => toNumber(v).toFixed(2);

  return (
    // <div className={`grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] ${gridGap} justify-items-center`}>
    <div className={`flex items-center justify-between mt-2`}>
      <div className={`flex flex-col ${gap}`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
          <span className={labelClass}>Payment type:</span>
          <span className={valueClass}>{payment}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
          <span className={labelClass}>Notes:</span>
          <span className={valueClass}>{data?.notes || "-"}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
          <span className={labelClass}>Tax fees:</span>
          <span className={valueClass}>{money(data?.tax_fees)}</span>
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

        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
          <span className={labelClass}>Total Amount:</span>
          <span className={valueClass}>{money(data?.total)}</span>
        </div>
      </div>
    </div>
  );
}
