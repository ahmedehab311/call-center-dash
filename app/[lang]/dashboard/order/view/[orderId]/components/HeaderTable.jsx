"use client";
import { Button } from "@/components/ui/button";
import { getStats } from "@/app/[lang]/dashboard/ordersForDashboard/getStats";
import { FaCheck, FaRegCopy, FaPrint } from "react-icons/fa";
import { useEffect, useRef, useState } from "react";
import EditWithVoid from "./EditWithVoid";
import EditWithoutVoid from "./EditWithoutVoid";
import TableBasic from "./table";
import {
    Dialog,
    DialogContent,
    DialogTrigger,
} from "@/components/ui/dialog";
import DataOrderPrice from "./DataOrderPrice";
// import PrintDialog from "./PrintDialog";
import ReceiptPreviewDialogCreate from "@/app/[lang]/dashboard/[orderType]/components/callcenter/dialogs/order/ReceiptPreviewDialog";
export default function HeaderTable({ OrderDetails, OrderDetailsItem, handleEditOrder, handleVoidItems, loadingVoid, loadingOrders }) {
    const isTestEnv = process.env.NEXT_PUBLIC_ENV === "test";
    const [openReceipt, setOpenReceipt] = useState(false);
    const [copied, setCopied] = useState(false);
    const stats = getStats();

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
    const [wrapperHeight, setWrapperHeight] = useState('auto');
    const observerRef = useRef(null);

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

    const statusStyle = stats.find(
        (s) => s.statusKey.toLowerCase() === OrderDetails?.status?.toLowerCase()
    );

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
                    <Button className="w-full"
                   variant="outline"
                        onClick={() => setOpenReceipt(true)}>  <FaPrint /></Button>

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
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="text-sm font-medium">
                                <FaPrint />
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[850px] w-full p-4" hiddenCloseIcon={true} size='lg'>
                            <div style={{ overflow: 'hidden', height: wrapperHeight }}>
                                <div ref={setContentRef} style={{ transform: 'scale(0.78)', transformOrigin: 'top left', width: `${100 / 0.78}%` }}>
                                    <div className="flex justify-between items-center gap-2 p-2 border rounded-md">
                                        {OrderDetails?.check_id && (
                                            <p className="text-md font-semibold">Check: #{OrderDetails?.check_id}</p>
                                        )}
                                        <p className="text-md font-semibold">Name: {OrderDetails?.user?.name || ""}</p>
                                        <p className="text-md font-semibold">Phone: {OrderDetails?.user_data?.phone || ""}</p>
                                    </div>

                                    {/* Order Table */}
                                    <div className="mt-4">
                                        <TableBasic OrderDetailsItem={OrderDetailsItem} loadingOrders={loadingOrders} />
                                        <DataOrderPrice OrderDetails={OrderDetails} loadingOrders={loadingOrders} />
                                    </div>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>
                    <EditWithoutVoid
                        OrderDetails={OrderDetails}
                        handleEditOrder={handleEditOrder} />
                </div>
            )}

        </div>
    )
}
