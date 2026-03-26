// import React, { forwardRef } from "react";

// function formatMoney(value) {
//     return parseFloat(value || 0).toFixed(2);
// }

// const ReceiptPdfContent = forwardRef(({ OrderDetails, OrderDetailsItem }, ref) => {
//     return (
//         <div
//             ref={ref}
//             className="bg-white text-black p-6"
//             style={{
//                 width: "100%",
//                 maxWidth: "740px",
//                 margin: "0 auto",
//                 background: "#fff",
//                 color: "#000",
//                 direction: "ltr",
//                 boxSizing: "border-box",
//             }}
//         >
//             <div
//                 style={{
//                     border: "1px solid #d1d5db",
//                     borderRadius: "8px",
//                     padding: "12px",
//                     marginBottom: "16px",
//                     fontSize: "14px",
//                     fontWeight: "600",
//                     display: "flex",
//                     justifyContent: "space-between",
//                     gap: "12px",
//                 }}
//             >
//                 <div>Name: {OrderDetails?.user?.name || "—"}</div>
//                 <div>Phone: {OrderDetails?.user_data?.phone || "—"}</div>
//             </div>

//             <table
//                 style={{
//                     width: "100%",
//                     borderCollapse: "collapse",
//                     fontSize: "14px",
//                 }}
//             >
//                 <thead>
//                     <tr>
//                         <th style={thStyle}>ITEM</th>
//                         <th style={thStyleCenter}>NOTES</th>
//                         <th style={thStyle}>PRICE</th>
//                         <th style={thStyleRight}>TOTAL</th>
//                     </tr>
//                 </thead>

//                 <tbody>
//                     {OrderDetailsItem?.map((item, index) => (
//                         <React.Fragment key={item?.id || index}>
//                             <tr style={{ pageBreakInside: "avoid" }}>
//                                 <td style={tdStyle}>
//                                     {item?.count} × {item?.info?.size_en || item?.name?.item_name || "-"}
//                                 </td>
//                                 <td style={tdStyleCenter}>{item?.special || "—"}</td>
//                                 <td style={tdStyle}>{formatMoney(item?.sub_total)}</td>
//                                 <td style={tdStyleRight}>{formatMoney(item?.total_price)}</td>
//                             </tr>

//                             {item?.size_condiments?.map((condiment, i) => {
//                                 const count = Number(condiment?.count || 0);
//                                 const price = parseFloat(condiment?.price || 0);
//                                 const total = (count * price).toFixed(2);

//                                 return (
//                                     <tr
//                                         key={`condiment-${index}-${i}`}
//                                         style={{ background: "#f9fafb", pageBreakInside: "avoid" }}
//                                     >
//                                         <td style={{ ...tdStyle, paddingLeft: "24px", fontSize: "13px" }}>
//                                             {count} × {condiment?.condiment_info?.name_en || "-"}
//                                         </td>
//                                         <td style={tdStyleCenter}></td>
//                                         <td style={{ ...tdStyle, fontSize: "13px" }}>{price.toFixed(2)}</td>
//                                         <td style={{ ...tdStyleRight, fontSize: "13px" }}>{total}</td>
//                                     </tr>
//                                 );
//                             })}
//                         </React.Fragment>
//                     ))}
//                 </tbody>
//             </table>

//             <div
//                 style={{
//                     display: "grid",
//                     gridTemplateColumns: "1fr 1fr",
//                     gap: "24px",
//                     marginTop: "24px",
//                     fontSize: "14px",
//                     pageBreakInside: "avoid",
//                 }}
//             >
//                 <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
//                     <div style={rowStyle}>
//                         <span style={labelStyle}>Payment type:</span>
//                         <span>{OrderDetails?.payment_method === 1 ? "Cash" : "Visa"}</span>
//                     </div>

//                     <div style={rowStyle}>
//                         <span style={labelStyle}>Notes:</span>
//                         <span>{OrderDetails?.notes || "-"}</span>
//                     </div>
//                     <div style={{ ...rowStyle, fontWeight: "700", fontSize: "16px" }}>
//                         <span>Total Amount:</span>
//                         <span>{formatMoney(OrderDetails?.total
//                             ? parseFloat(
//                                 OrderDetails.total.replace(/\s/g, "").replace(",", ".")
//                             ).toFixed(2)
//                             : "0.00")}</span>
//                     </div>
//                 </div>

//                 <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
//                     <div style={rowStyle}>
//                         <span style={labelStyle}>Delivery fees:</span>
//                         <span>{formatMoney(OrderDetails?.delivery_fees?.match(/\.\d+$/)
//                             ? OrderDetails.delivery_fees
//                             : OrderDetails?.delivery_fees?.replace(/\.$/, ""))}</span>
//                     </div>

//                     <div style={rowStyle}>
//                         <span style={labelStyle}>Sub Total:</span>
//                         <span>{formatMoney(OrderDetails?.sub_total)}</span>
//                     </div>

//                     <div style={rowStyle}>
//                         <span style={labelStyle}>Tax fees:</span>
//                         <span>{formatMoney(OrderDetails?.tax_fees)}</span>
//                     </div>


//                 </div>
//             </div>
//         </div>
//     );
// });

// ReceiptPdfContent.displayName = "ReceiptPdfContent";

// const thStyle = {
//     border: "1px solid #d1d5db",
//     padding: "10px",
//     textAlign: "left",
//     fontWeight: "700",
// };

// const thStyleCenter = {
//     ...thStyle,
//     textAlign: "center",
// };

// const thStyleRight = {
//     ...thStyle,
//     textAlign: "right",
// };

// const tdStyle = {
//     border: "1px solid #d1d5db",
//     padding: "10px",
//     verticalAlign: "top",
//     textAlign: "left",
// };

// const tdStyleCenter = {
//     ...tdStyle,
//     textAlign: "center",
// };

// const tdStyleRight = {
//     ...tdStyle,
//     textAlign: "right",
// };

// const rowStyle = {
//     display: "flex",
//     justifyContent: "space-between",
//     gap: "12px",
// };

// const labelStyle = {
//     fontWeight: "600",
// };

// export default ReceiptPdfContent;
import React, { forwardRef } from "react";

function formatMoney(value) {
  const num = Number(String(value ?? 0).replace(",", ".").replace(/\s/g, ""));
  return Number.isFinite(num) ? num.toFixed(2) : "0.00";
}

const ReceiptPdfContent = forwardRef(({ OrderDetails, OrderDetailsItem }, ref) => {
  const totalAmount = OrderDetails?.total
    ? Number(String(OrderDetails.total).replace(/\s/g, "").replace(",", "."))
    : 0;

  return (
    <div
      ref={ref}
      className="mx-auto w-full max-w-[740px] box-border bg-white p-6 text-black"
      style={{ direction: "ltr" }}
    >
      {/* Header */}
      <div className="mb-4 flex min-h-[64px] items-center justify-between rounded-lg border border-gray-300 px-4 py-3 text-[14px] font-semibold">
        <div className="flex min-h-[28px] items-center">
          <span>Name: {OrderDetails?.user?.name || "—"}</span>
        </div>

        <div className="flex min-h-[28px] items-center text-right">
          <span>Phone: {OrderDetails?.user_data?.phone || "—"}</span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-none">
        <table className="w-full table-fixed border-collapse text-[14px]">
          <thead>
            <tr>
              <th className="h-[56px] w-[48%] border border-gray-300 px-3 text-left align-middle font-bold">
                ITEM
              </th>
              <th className="h-[56px] w-[16%] border border-gray-300 px-3 text-center align-middle font-bold">
                NOTES
              </th>
              <th className="h-[56px] w-[16%] border border-gray-300 px-3 text-left align-middle font-bold">
                PRICE
              </th>
              <th className="h-[56px] w-[20%] border border-gray-300 px-3 text-right align-middle font-bold">
                TOTAL
              </th>
            </tr>
          </thead>

          <tbody>
            {OrderDetailsItem?.map((item, index) => (
              <React.Fragment key={item?.id || index}>
                <tr className="break-inside-avoid">
                  <td className="border border-gray-300 px-3 py-4 align-middle break-words">
                    {item?.count} × {item?.info?.size_en || item?.name?.item_name || "-"}
                  </td>

                  <td className="border border-gray-300 px-3 py-4 text-center align-middle break-words">
                    {item?.special || "—"}
                  </td>

                  <td className="border border-gray-300 px-3 py-4 align-middle">
                    {formatMoney(item?.sub_total)}
                  </td>

                  <td className="border border-gray-300 px-3 py-4 text-right align-middle">
                    {formatMoney(item?.total_price)}
                  </td>
                </tr>

                {item?.size_condiments?.map((condiment, i) => {
                  const count = Number(condiment?.count || 0);
                  const price = Number(condiment?.price || 0);
                  const total = (count * price).toFixed(2);

                  return (
                    <tr key={`condiment-${index}-${i}`} className="break-inside-avoid bg-gray-50">
                      <td className="border border-gray-300 px-6 py-3 align-middle text-[13px] break-words">
                        {count} × {condiment?.condiment_info?.name_en || "-"}
                      </td>

                      <td className="border border-gray-300 px-3 py-3 text-center align-middle text-[13px]">
                        —
                      </td>

                      <td className="border border-gray-300 px-3 py-3 align-middle text-[13px]">
                        {price.toFixed(2)}
                      </td>

                      <td className="border border-gray-300 px-3 py-3 text-right align-middle text-[13px]">
                        {total}
                      </td>
                    </tr>
                  );
                })}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer totals */}
      <div className="mt-6 grid grid-cols-2 gap-x-8 text-[14px]">
        <div className="space-y-4">
          <div className="flex min-h-[32px] items-center justify-between gap-3">
            <span className="font-semibold">Payment type:</span>
            <span>{OrderDetails?.payment_method === 1 ? "Cash" : "Visa"}</span>
          </div>

          <div className="flex min-h-[32px] items-center justify-between gap-3">
            <span className="font-semibold">Notes:</span>
            <span className="text-right">{OrderDetails?.notes || "-"}</span>
          </div>

          <div className="flex min-h-[38px] items-center justify-between gap-3 text-[16px] font-bold">
            <span>Total Amount:</span>
            <span>{formatMoney(totalAmount)}</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex min-h-[32px] items-center justify-between gap-3">
            <span className="font-semibold">Delivery fees:</span>
            <span>
              {formatMoney(
                OrderDetails?.delivery_fees?.match?.(/\.\d+$/)
                  ? OrderDetails.delivery_fees
                  : OrderDetails?.delivery_fees?.replace?.(/\.$/, "") ?? 0
              )}
            </span>
          </div>

          <div className="flex min-h-[32px] items-center justify-between gap-3">
            <span className="font-semibold">Sub Total:</span>
            <span>{formatMoney(OrderDetails?.sub_total)}</span>
          </div>

          <div className="flex min-h-[32px] items-center justify-between gap-3">
            <span className="font-semibold">Tax fees:</span>
            <span>{formatMoney(OrderDetails?.tax_fees)}</span>
          </div>
        </div>
      </div>
    </div>
  );
});

ReceiptPdfContent.displayName = "ReceiptPdfContent";

export default ReceiptPdfContent;