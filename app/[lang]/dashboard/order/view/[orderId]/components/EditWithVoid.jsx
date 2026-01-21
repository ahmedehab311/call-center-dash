import { Button } from '@/components/ui/button'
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
function EditWithVoid({ showVoidButton, loadingVoid, handleVoidItems, OrderDetails, handleEditOrder }) {
    return (
        <div className="flex gap-3">
            {showVoidButton && (
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button className="w-full" color="destructive" disabled={loadingVoid}>
                            {loadingVoid ? "Voiding..." : "Void"}
                        </Button>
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
                            <AlertDialogCancel type="button" variant="outline" color="info">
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
            )}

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
    )
}

export default EditWithVoid