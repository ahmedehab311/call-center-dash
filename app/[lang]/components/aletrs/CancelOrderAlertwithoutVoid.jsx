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
import ReceiptPreviewDialogCreate from "../../dashboard/[orderType]/components/callcenter/dialogs/order/ReceiptPreviewDialog";
function CancelOrderAlertwithoutVoid({ handleCacelOrder, setCreateOrderDialogOpen, handleVoidItems, isEditMode, loadingVoid , cartItems, createSummary  }) {
      const [openReceipt, setOpenReceipt] = useState(false);
    return (
        <>
            <div className={`flex gap-3 mt-2 ${isEditMode ?  "flex-row" : "flex-col"}`} >
                <Button
            className="flex-1"
                    color="success"
                    onClick={() => setCreateOrderDialogOpen(true)}
                >
                    Checkout
                </Button>
              <div className="flex items-center flex-1 gap-3">
                  <AlertDialog className="flex-1">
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
                   {!isEditMode && (
                                        <>
                                            <Button className="w-full"
                                                // color="destructive" 
                                                onClick={() => setOpenReceipt(true)}>Print Preview</Button>
                
                                            <ReceiptPreviewDialogCreate
                                                open={openReceipt}
                                                onOpenChange={setOpenReceipt}
                                                cartItems={cartItems}
                                                summary={createSummary}
                                            />
                                        </>
                                    )}
              </div>
            </div>
        </>



    )
}

export default CancelOrderAlertwithoutVoid