import React, { forwardRef } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

function formatMoney(value) {
    return parseFloat(value || 0).toFixed(2);
}

const ReceiptPrintContent = forwardRef(({ OrderDetails, OrderDetailsItem }, ref) => {
    return (
        <div ref={ref} className="print-receipt bg-white text-black p-6">
            <style>
                {`
          @media print {
            @page {
              size: A4;
              margin: 12mm;
            }

            html, body {
              background: white !important;
            }

            .print-receipt {
              width: 100%;
              color: black !important;
              background: white !important;
              font-size: 12px;
            }

            table {
              width: 100%;
              border-collapse: collapse;
            }

            thead {
              display: table-header-group;
            }

            tfoot {
              display: table-footer-group;
            }

            tr, td, th {
              page-break-inside: avoid;
            }

            .no-break {
              page-break-inside: avoid;
              break-inside: avoid;
            }

            .page-break {
              page-break-before: always;
              break-before: page;
            }
          }
        `}
            </style>

            {/* Header */}
            <div className="border rounded-md p-3 mb-4">
                <div className="flex justify-between items-center gap-2 text-sm font-semibold">
                    <div>
                        {OrderDetails?.check_id ? `Check: #${OrderDetails.check_id}` : ""}
                    </div>
                    <div>Name: {OrderDetails?.user?.name || ""}</div>
                    <div>Phone: {OrderDetails?.user_data?.phone || ""}</div>
                </div>
            </div>

            {/* Items Table */}
            <div className="no-break">
                <table className="w-full border border-collapse">
                    <thead>
                        <tr>
                            <th className="border px-3 py-2 text-left">ITEM</th>
                            <th className="border px-3 py-2 text-center">NOTES</th>
                            <th className="border px-3 py-2 text-left">PRICE</th>
                            <th className="border px-3 py-2 text-right">TOTAL</th>
                        </tr>
                    </thead>

                    <tbody>
                        {OrderDetailsItem?.map((item, index) => (
                            <React.Fragment key={item?.id || index}>
                                <tr>
                                    <td className="border px-3 py-2 align-top">
                                        {item?.count} × {item?.info?.size_en || item?.name?.item_name}
                                    </td>
                                    <td className="border px-3 py-2 text-center align-top">
                                        {item?.special || "—"}
                                    </td>
                                    <td className="border px-3 py-2 align-top">
                                        {formatMoney(item?.sub_total)}
                                    </td>
                                    <td className="border px-3 py-2 text-right align-top">
                                        {formatMoney(item?.total_price)}
                                    </td>
                                </tr>

                                {item?.size_condiments?.map((condiment, i) => {
                                    const count = Number(condiment?.count || 0);
                                    const price = parseFloat(condiment?.price || 0);
                                    const total = (count * price).toFixed(2);

                                    return (
                                        <tr key={`condiment-${index}-${i}`}>
                                            <td className="border px-6 py-2 text-sm">
                                                {count} × {condiment?.condiment_info?.name_en}
                                            </td>
                                            <td className="border px-3 py-2"></td>
                                            <td className="border px-3 py-2 text-sm">
                                                {price.toFixed(2)}
                                            </td>
                                            <td className="border px-3 py-2 text-right text-sm">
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

            {/* Totals */}
            <div className="grid grid-cols-2 gap-6 mt-6 text-sm">
                <div className="space-y-3">
                    <div className="flex justify-between gap-3">
                        <span className="font-semibold">Payment type:</span>
                        <span>{OrderDetails?.payment_method === 1 ? "Cash" : "Visa"}</span>
                    </div>

                    <div className="flex justify-between gap-3">
                        <span className="font-semibold">Notes:</span>
                        <span>{OrderDetails?.notes || "-"}</span>
                    </div>
                    <div className="flex justify-between gap-3 text-base font-bold">
                        <span>Total Amount:</span>
                        <span>{formatMoney(OrderDetails?.total)}</span>
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="flex justify-between gap-3">
                        <span className="font-semibold">Delivery fees:</span>
                        <span>{formatMoney(OrderDetails?.delivery_fees)}</span>
                    </div>

                    <div className="flex justify-between gap-3">
                        <span className="font-semibold">Sub Total:</span>
                        <span>{formatMoney(OrderDetails?.sub_total)}</span>
                    </div>

                    <div className="flex justify-between gap-3">
                        <span className="font-semibold">Tax fees:</span>
                        <span>{formatMoney(OrderDetails?.tax_fees)}</span>
                    </div>


                </div>
            </div>
        </div>
    );
});

ReceiptPrintContent.displayName = "ReceiptPrintContent";

export default ReceiptPrintContent;