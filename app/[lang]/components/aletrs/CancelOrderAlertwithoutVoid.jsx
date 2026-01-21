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
function CancelOrderAlertwithoutVoid({ handleCacelOrder, setCreateOrderDialogOpen, handleVoidItems, isEditMode, loadingVoid }) {
    return (
        <>
            <div className="flex  gap-3 mt-2">
                <Button
                    className="w-full"
                    color="success"
                    onClick={() => setCreateOrderDialogOpen(true)}
                >
                    Checkout
                </Button>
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
            </div>
        </>



    )
}

export default CancelOrderAlertwithoutVoid