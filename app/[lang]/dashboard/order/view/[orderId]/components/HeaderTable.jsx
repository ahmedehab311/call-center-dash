"use client";

import { Button } from "@/components/ui/button";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { getStats } from "@/app/[lang]/dashboard/ordersTypes/getStats";
export default function HeaderTable({ OrderDetails, handleEditOrder, handleVoidItems, loadingVoid, loadingOrders }) {

    const stats = getStats();

    const statusStyle = stats.find(
        (s) => s.statusKey.toLowerCase() === OrderDetails?.status?.toLowerCase()
    );
    // console.log("statusStyle", statusStyle)

    return (

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2  my-5">

            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3 text-sm font-medium text-gray-700 dark:text-gray-300 ">
                {OrderDetails?.check_id && (
                    <span className="border-[1px] border-primary  px-2 py-1 rounded-[10px]"># {OrderDetails?.check_id}</span>
                )}
                <span className="border-[1px] border-[#1abc9c]  px-2 py-1 rounded-[10px]">{OrderDetails?.source}</span>

                <span className={`border-[1px] ${statusStyle?.borderColor || "border-gray-300"}  px-2 py-1 rounded-[10px]`}>{OrderDetails?.status}</span>
            </div>

            <div className="flex gap-3">
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        {["pending", "processing"].includes(OrderDetails?.status?.toLowerCase()) && (
                            <Button
                                className="w-full"
                                color="destructive"
                                disabled={loadingVoid}
                            >
                                {loadingVoid ? "Voiding..." : "Void"}
                            </Button>
                        )}

                    </AlertDialogTrigger>
                    <AlertDialogContent className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200">
                        <AlertDialogHeader>
                            <AlertDialogTitle className="text-gray-800 dark:text-gray-200">
                                Are you absolutely sure?
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-gray-600 dark:text-gray-400">
                                This action cannot be undone. The entire order will be voided and
                                cannot be recovered.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel
                                type="button"
                                variant="outline"
                                className="text-gray-800 dark:text-gray-200 border-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700"
                            >
                                Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                                className="bg-red-600 hover:bg-red-500 text-white"
                                onClick={handleVoidItems}

                            >
                                {loadingVoid ? "Voiding..." : "Ok"}
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                {OrderDetails?.edit === 0 && (
                    ["pending", "processing"].includes(OrderDetails?.status?.toLowerCase()) && (

                        <Button
                            className="py-[6px] px- text-sm"
                            onClick={handleEditOrder}
                        >
                            Edit
                        </Button>
                    )
                )}


            </div>
        </div>
    )
}
