import { useState } from "react";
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
import { Button } from "@/components/ui/button";
import ReceiptPreviewDialog from "../../dashboard/[orderType]/components/callcenter/dialogs/order/ReceiptPreviewDialog";
function CancelOrderAlertWithVoid({ handleCacelOrder, setCreateOrderDialogOpen, handleVoidItems, isEditMode, loadingVoid, cartItems, createSummary,isCheckoutDisabledBecauseNoBranches }) {
    const [openReceipt, setOpenReceipt] = useState(false);
    return (
        <>
            {/* <div className={` ${isEditMode ? "flex-col " : ""} flex gap-3 mt-2`}> */}
            <div className={`flex  ${isEditMode ? "flex-col " : ""}  gap-2 mt-2`}>
                <Button
                    className="w-full"
                    color="success"
                    onClick={() => setCreateOrderDialogOpen(true)}
                    disabled={isCheckoutDisabledBecauseNoBranches}
                >
                    Checkout
                </Button>

                <div className="flex w-full gap-3 ">
                    <AlertDialog className="-1">
                        <AlertDialogTrigger asChild>
                            <Button className="w-full" color="destructive">
                                Cancel
                            </Button>
                        </AlertDialogTrigger>

                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>
                                    Are you absolutely sure?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                    {isEditMode ? 'If you cancel now, all entered information will be lost and the order will not be edited.'
                                        : 'If you cancel now, all entered information will be lost and the order will not be created.'}
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel
                                    type="button"
                                    variant="outline"
                                    color="info"
                                >
                                    Cancel
                                </AlertDialogCancel>
                                <AlertDialogAction
                                    className="bg-destructive hover:bg-destructive/80"
                                    onClick={handleCacelOrder}
                                >
                                    Ok
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                   
                    <AlertDialog className="">
                        <AlertDialogTrigger asChild>
                            {isEditMode && (
                                <Button
                                    className="w-full"
                                    color="destructive"
                                    disabled={loadingVoid}
                                >
                                    {loadingVoid ? "Voiding..." : "Void"}
                                </Button>
                            )}
                        </AlertDialogTrigger>
                        <AlertDialogContent className="text-gray-800 bg-white dark:bg-gray-800 dark:text-gray-200">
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
                                    color="info"
                                >
                                    Cancel
                                </AlertDialogCancel>
                                <AlertDialogAction
                                    className="text-white bg-red-600 hover:bg-red-500"
                                    onClick={handleVoidItems}

                                >
                                    Ok
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>


                </div>
            </div>
        </>



    )
}

export default CancelOrderAlertWithVoid
 {/* {!isEditMode && (
                        <>
                            <Button className="w-full"
                                // color="destructive" 
                                onClick={() => setOpenReceipt(true)}>Print Preview</Button>

                            <ReceiptPreviewDialog
                                open={openReceipt}
                                onOpenChange={setOpenReceipt}
                                cartItems={cartItems}
                                summary={createSummary}
                            />
                        </>
                    )} */}