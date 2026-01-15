import { FiTrash2 } from 'react-icons/fi'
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
function DeleteItemFromCartAlert({
    handleRemoveItem,
    item,
    open,
    onOpenChange,
    showTrigger = true,
}) {

    if (!item) return null;

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            {showTrigger && (
                <AlertDialogTrigger asChild>
                    <button className="flex items-center text-red-500 hover:text-red-400 gap-[2px] disabled:cursor-not-allowed disabled:opacity-50" disabled={item.quantity === 0}>
                        <FiTrash2 className="text-l" />
                    </button>
                </AlertDialogTrigger>
            )}
            <AlertDialogContent className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200">
                <AlertDialogHeader>
                    <AlertDialogTitle className="text-gray-800 dark:text-gray-200">
                        Are you absolutely sure?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-gray-600 dark:text-gray-400">

                        {item.isOld ? " This action cannot be undone. The entire item will be voided and cannot be recovered."
                            : "This action cannot be undone. This will permanently delete this itemfrom your saved items."

                        }
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel
                        type="button"
                     u   variant="outline"
                        className="text-gray-800 dark:text-gray-200 border-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700"
                    >
                        Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                        className="bg-red-600 hover:bg-red-500 text-white"
                        onClick={() =>
                            handleRemoveItem(item.cartId)
                        }
                    >
                        Ok
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}

export default DeleteItemFromCartAlert
