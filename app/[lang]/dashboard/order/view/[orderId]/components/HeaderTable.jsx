"use client";
import { Button } from "@/components/ui/button";
import { getStats } from "@/app/[lang]/dashboard/ordersForDashboard/getStats";
import { FaCheck, FaRegCopy, FaPrint } from "react-icons/fa";
import { useEffect, useRef, useState } from "react";
import EditWithVoid from "./EditWithVoid";
import EditWithoutVoid from "./EditWithoutVoid";
// import PrintDialog from "./PrintDialog";
import ReceiptPreviewDialogCreate from "@/app/[lang]/dashboard/[orderType]/components/callcenter/dialogs/order/ReceiptPreviewDialog";
import { useReactToPrint } from "react-to-print";
import ReceiptPrintContent from "./ReceiptPrintContent";
import html2pdf from "html2pdf.js";
import ReceiptPdfContent from "./ReceiptPdfContent";
export default function HeaderTable({ OrderDetails, OrderDetailsItem, handleEditOrder, handleVoidItems, loadingVoid, loadingOrders }) {
    const isTestEnv = process.env.NEXT_PUBLIC_ENV === "test";
    const [openReceipt, setOpenReceipt] = useState(false);
    const [copied, setCopied] = useState(false);
    const stats = getStats();
    const printRef = useRef(null);
    const pdfRef = useRef(null);
    const [wrapperHeight, setWrapperHeight] = useState('auto');
    const observerRef = useRef(null);
    const hasAnyItemCount = Array.isArray(OrderDetailsItem)
        ? OrderDetailsItem.some((it) => Number(it?.count) > 0)
        : false;

    const showVoidButton =
        ["pending", "processing"].includes(OrderDetails?.status?.toLowerCase()) &&
        hasAnyItemCount;


    const fallbackCopyTextToClipboard = (text) => {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        try {
            document.execCommand('copy');
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Fallback copy failed", err);
        }

        document.body.removeChild(textArea);
    };

    const handleCopy = () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(OrderDetails?.order_id).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            }).catch(() => fallbackCopyTextToClipboard(OrderDetails?.order_id));
        } else {
            fallbackCopyTextToClipboard(OrderDetails?.order_id);
        }
    };

    // Use a callback ref to handle the dynamic mounting of DialogContent


    const setContentRef = (node) => {
        if (observerRef.current) {
            observerRef.current.disconnect();
            observerRef.current = null;
        }

        if (node) {
            const observer = new ResizeObserver((entries) => {
                for (let entry of entries) {
                    setWrapperHeight(entry.contentRect.height * 0.78);
                }
            });
            observer.observe(node);
            observerRef.current = observer;
        }
    };
    const handlePrintReceipt = useReactToPrint({
        contentRef: printRef,
        documentTitle: `receipt-${OrderDetails?.order_id || "order"}`,
    });
    const statusStyle = stats.find(
        (s) => s.statusKey.toLowerCase() === OrderDetails?.status?.toLowerCase()
    );
const handleDownloadPdf = async () => {
  const element = pdfRef.current;
  if (!element) return;

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const opt = {
    margin: [5, 5, 5, 5],
    filename: `order-${OrderDetails?.id || "receipt"}.pdf`,
    image: { type: "jpeg", quality: 1 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      letterRendering: true,
      scrollX: 0,
      scrollY: 0,
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight,
    },
    jsPDF: {
      unit: "mm",
      format: "a4",
      orientation: "portrait",
    },
    pagebreak: {
      mode: ["css", "legacy"],
      avoid: ["tr"],
    },
  };

  await html2pdf().set(opt).from(element).save();
};
    return (

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2  my-5">

            <div className="flex flex-col  sm:flex-row sm:items-center flex-wrap gap-3 sm:gap-3 text-sm font-medium text-gray-700 dark:text-gray-300 ">
                {OrderDetails?.check_id && (
                    <span className="border-[1px] border-primary  px-2 py-1 rounded-[10px]"># {OrderDetails?.check_id}</span>
                )}

                <div className="flex items-center gap-2 cursor-pointer" onClick={handleCopy}>
                    <span className="border-[1px] border-gray-400 px-2 py-1 rounded-[10px] flex items-center gap-2">
                        {OrderDetails?.order_id}
                        <button

                            className="p-1 bg-gray-200 dark:bg-gray-700 rounded hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                        >
                            {copied ? <FaCheck /> : <FaRegCopy />}
                        </button>
                    </span>
                </div>
                <span className="border-[1px] border-[#1abc9c]  px-2 py-1 rounded-[10px]">{OrderDetails?.source}</span>

                <span className={`border-[1px] ${statusStyle?.borderColor || "border-gray-300"}  px-2 py-1 rounded-[10px]`}>{OrderDetails?.status}</span>
            </div>


            {isTestEnv ? (

                <div className="flex gap-2 items-center">
                    {/* <Dialog>
                <DialogTrigger asChild>
                    <Button variant="outline" className="text-sm font-medium">
                        <FaPrint />
                    </Button>
                </DialogTrigger>
                  <DialogContent className="sm:max-w-[850px] w-full p-4" hiddenCloseIcon={true} >
                  <div style={{ overflow: 'hidden', height: wrapperHeight }}>
                    <div ref={setContentRef} style={{ transform: 'scale(0.78)', transformOrigin: 'top left', width: `${100 / 0.78}%` }}>
                      <div className="flex justify-between items-center gap-2 p-2 border rounded-md">
                        {OrderDetails?.check_id && (
                          <p className="text-md font-semibold">Check: #{OrderDetails?.check_id}</p>
                        )}
                        <p className="text-md font-semibold">Name: {OrderDetails?.user?.name || ""}</p>
                        <p className="text-md font-semibold">Phone: {OrderDetails?.user_data?.phone || ""}</p>
                      </div>

                      <div className="mt-4">
                        <TableBasic OrderDetailsItem={OrderDetailsItem} loadingOrders={loadingOrders} />
                        <DataOrderPrice OrderDetails={OrderDetails} loadingOrders={loadingOrders} />
                      </div>
                    </div>
                  </div>
                </DialogContent>
            </Dialog> */}
                    {/* <PrintDialog OrderDetails={OrderDetails} OrderDetailsItem={OrderDetailsItem} loadingOrders={loadingOrders} /> */}
                    {/* <ReceiptPreviewDialogCreate  OrderDetails={OrderDetails} OrderDetailsItem={OrderDetailsItem} loadingOrders={loadingOrders}  /> */}
                    <Button className="w-full" variant="outline" onClick={handleDownloadPdf}>
                           <FaPrint />
                    </Button>
                    <div className="hidden">
                  <ReceiptPdfContent
                            ref={pdfRef}
                            OrderDetails={OrderDetails}
                            OrderDetailsItem={OrderDetailsItem}
                        />
                    </div>
                    {/* <div className="hidden">
                        <ReceiptPrintContent
                            ref={printRef}
                            OrderDetails={OrderDetails}
                            OrderDetailsItem={OrderDetailsItem}
                        />
                    </div> */}

                    <ReceiptPreviewDialogCreate
                        open={openReceipt}
                        onOpenChange={setOpenReceipt}
                        OrderDetailsItem={OrderDetailsItem}
                        OrderDetails={OrderDetails}
                    />
                    <EditWithVoid
                        showVoidButton={showVoidButton}
                        loadingVoid={loadingVoid}
                        handleVoidItems={handleVoidItems}
                        OrderDetails={OrderDetails}
                        handleEditOrder={handleEditOrder} />


                </div>
            ) : (

                <div className="flex gap-2 items-center">
                    <Button className="w-full" variant="outline" onClick={handlePrintReceipt}>
                        <FaPrint />
                    </Button>
                    <div className="hidden">
                  <ReceiptPdfContent
                            ref={pdfRef}
                            OrderDetails={OrderDetails}
                            OrderDetailsItem={OrderDetailsItem}
                        />
                    </div>
                    <EditWithoutVoid
                        OrderDetails={OrderDetails}
                        handleEditOrder={handleEditOrder} />
                </div>
            )}

        </div>
    )
}

//  <Dialog>
//                             <DialogTrigger asChild>
//                             </DialogTrigger>
//                             <DialogContent className="sm:max-w-[850px] w-full p-4" hiddenCloseIcon={true} size='lg'>
//                                  <div
//                                     ref={ref}
//                                     className="mx-auto w-full max-w-[740px] box-border bg-white p-6 text-black"
//                                     style={{ direction: "ltr" }}
//                                   >
//                                     {/* Header */}
//                                     <div className="mb-4 flex min-h-[64px] items-center justify-between rounded-lg border border-gray-300 px-4 py-3 text-[14px] font-semibold">
//                                       <div className="flex min-h-[28px] items-center">
//                                         <span>Name: {OrderDetails?.user?.name || "—"}</span>
//                                       </div>
                              
//                                       <div className="flex min-h-[28px] items-center text-right">
//                                         <span>Phone: {OrderDetails?.user_data?.phone || "—"}</span>
//                                       </div>
//                                     </div>
                              
//                                     {/* Table */}
//                                     <div className="overflow-hidden rounded-none">
//                                       <table className="w-full table-fixed border-collapse text-[14px]">
//                                         <thead>
//                                           <tr>
//                                             <th className="h-[56px] w-[48%] border border-gray-300 px-3 text-left align-middle font-bold">
//                                               ITEM
//                                             </th>
//                                             <th className="h-[56px] w-[16%] border border-gray-300 px-3 text-center align-middle font-bold">
//                                               NOTES
//                                             </th>
//                                             <th className="h-[56px] w-[16%] border border-gray-300 px-3 text-left align-middle font-bold">
//                                               PRICE
//                                             </th>
//                                             <th className="h-[56px] w-[20%] border border-gray-300 px-3 text-right align-middle font-bold">
//                                               TOTAL
//                                             </th>
//                                           </tr>
//                                         </thead>
                              
//                                         <tbody>
//                                           {OrderDetailsItem?.map((item, index) => (
//                                             <React.Fragment key={item?.id || index}>
//                                               <tr className="break-inside-avoid">
//                                                 <td className="border border-gray-300 px-3 py-4 align-middle break-words">
//                                                   {item?.count} × {item?.info?.size_en || item?.name?.item_name || "-"}
//                                                 </td>
                              
//                                                 <td className="border border-gray-300 px-3 py-4 text-center align-middle break-words">
//                                                   {item?.special || "—"}
//                                                 </td>
                              
//                                                 <td className="border border-gray-300 px-3 py-4 align-middle">
//                                                   {formatMoney(item?.sub_total)}
//                                                 </td>
                              
//                                                 <td className="border border-gray-300 px-3 py-4 text-right align-middle">
//                                                   {formatMoney(item?.total_price)}
//                                                 </td>
//                                               </tr>
                              
//                                               {item?.size_condiments?.map((condiment, i) => {
//                                                 const count = Number(condiment?.count || 0);
//                                                 const price = Number(condiment?.price || 0);
//                                                 const total = (count * price).toFixed(2);
                              
//                                                 return (
//                                                   <tr key={`condiment-${index}-${i}`} className="break-inside-avoid bg-gray-50">
//                                                     <td className="border border-gray-300 px-6 py-3 align-middle text-[13px] break-words">
//                                                       {count} × {condiment?.condiment_info?.name_en || "-"}
//                                                     </td>
                              
//                                                     <td className="border border-gray-300 px-3 py-3 text-center align-middle text-[13px]">
//                                                       —
//                                                     </td>
                              
//                                                     <td className="border border-gray-300 px-3 py-3 align-middle text-[13px]">
//                                                       {price.toFixed(2)}
//                                                     </td>
                              
//                                                     <td className="border border-gray-300 px-3 py-3 text-right align-middle text-[13px]">
//                                                       {total}
//                                                     </td>
//                                                   </tr>
//                                                 );
//                                               })}
//                                             </React.Fragment>
//                                           ))}
//                                         </tbody>
//                                       </table>
//                                     </div>
                              
//                                     {/* Footer totals */}
//                                     <div className="mt-6 grid grid-cols-2 gap-x-8 text-[14px]">
//                                       <div className="space-y-4">
//                                         <div className="flex min-h-[32px] items-center justify-between gap-3">
//                                           <span className="font-semibold">Payment type:</span>
//                                           <span>{OrderDetails?.payment_method === 1 ? "Cash" : "Visa"}</span>
//                                         </div>
                              
//                                         <div className="flex min-h-[32px] items-center justify-between gap-3">
//                                           <span className="font-semibold">Notes:</span>
//                                           <span className="text-right">{OrderDetails?.notes || "-"}</span>
//                                         </div>
                              
//                                         <div className="flex min-h-[38px] items-center justify-between gap-3 text-[16px] font-bold">
//                                           <span>Total Amount:</span>
//                                           <span>{formatMoney(totalAmount)}</span>
//                                         </div>
//                                       </div>
                              
//                                       <div className="space-y-4">
//                                         <div className="flex min-h-[32px] items-center justify-between gap-3">
//                                           <span className="font-semibold">Delivery fees:</span>
//                                           <span>
//                                             {formatMoney(
//                                               OrderDetails?.delivery_fees?.match?.(/\.\d+$/)
//                                                 ? OrderDetails.delivery_fees
//                                                 : OrderDetails?.delivery_fees?.replace?.(/\.$/, "") ?? 0
//                                             )}
//                                           </span>
//                                         </div>
                              
//                                         <div className="flex min-h-[32px] items-center justify-between gap-3">
//                                           <span className="font-semibold">Sub Total:</span>
//                                           <span>{formatMoney(OrderDetails?.sub_total)}</span>
//                                         </div>
                              
//                                         <div className="flex min-h-[32px] items-center justify-between gap-3">
//                                           <span className="font-semibold">Tax fees:</span>
//                                           <span>{formatMoney(OrderDetails?.tax_fees)}</span>
//                                         </div>
//                                       </div>
//                                     </div>
//                                   </div>
//                             </DialogContent>
//                         </Dialog>