import { Button } from "@/components/ui/button";

export default function HeaderTable({ OrderDetails, handleEditOrder, handleVoidItems, loadingVoid }) {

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
                <Button
                    className="w-"
                    color="destructive"
                    onClick={handleVoidItems}
                    disabled={loadingVoid}
                >
                    {loadingVoid ? "Voiding..." : "Void"}
                </Button>
                <Button
                    className="py-[6px] px- text-sm"
                    onClick={handleEditOrder}
                >
                    Edit
                </Button>

            </div>
        </div>
    )
}
