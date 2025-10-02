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
export default function HeaderTable({ OrderDetails, handleEditOrder, handleVoidItems, loadingVoid,loadingOrders }) {

    return (

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-2 gap-2">
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-6 text-sm font-medium text-gray-700 dark:text-gray-300">
                {OrderDetails?.check_id && (
                    <span>Check: {OrderDetails?.check_id}</span>
                )}
                <span>Source: {OrderDetails?.source}</span>
                <span>Status: {OrderDetails?.status}</span>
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

                {["pending", "processing"].includes(OrderDetails?.status?.toLowerCase()) && (

                    <Button
                        className="py-[6px] px- text-sm"
                        onClick={handleEditOrder}
                    >
                        Edit
                    </Button>
                )}


            </div>
        </div>
    )
}
