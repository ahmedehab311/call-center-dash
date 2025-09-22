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
import VoidButton from "../VoidButton";
function CancelOrderAlert({ handleCacelOrder, setCreateOrderDialogOpen, handleVoidItems, isEditMode, loadingVoid }) {
    return (
        // <>
        //     <div className="flex items-center justify-between gap-5 my-5">
        //         <AlertDialog>
        //             <AlertDialogTrigger asChild>
        //                 <Button className="w-1/2" color="destructive">
        //                     Cancel
        //                 </Button>
        //             </AlertDialogTrigger>

        //             <AlertDialogContent>
        //                 <AlertDialogHeader>
        //                     <AlertDialogTitle>
        //                         Are you absolutely sure?
        //                     </AlertDialogTitle>
        //                     <AlertDialogDescription>
        //                         This action will reset everything and start the
        //                         process from the beginning.
        //                     </AlertDialogDescription>
        //                 </AlertDialogHeader>
        //                 <AlertDialogFooter>
        //                     <AlertDialogCancel
        //                         type="button"
        //                         variant="outline"
        //                         color="info"
        //                     >
        //                         Cancel
        //                     </AlertDialogCancel>
        //                     <AlertDialogAction
        //                         className="bg-destructive hover:bg-destructive/80"
        //                         onClick={handleCacelOrder}
        //                     >
        //                         Ok
        //                     </AlertDialogAction>
        //                 </AlertDialogFooter>
        //             </AlertDialogContent>
        //         </AlertDialog>
        //         <Button
        //             className="w-1/2 "
        //             color="success"
        //             onClick={() => setCreateOrderDialogOpen(true)}
        //         >
        //             Checkout

        //         </Button>
        //     </div>
        //     <Button
        //         className="w-full"
        //         color="destructive"
        //         onClick={handleVoidItems}
        //     >
        //         Void

        //     </Button>
        // </>
        <>
            <div className="flex flex-col gap-3 my-5">
                <div className="flex gap-3">
                    {/* العمود الأول: Cancel + Void */}
                    <div className="flex flex-col gap-3 w-1/2">
                        <AlertDialog>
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
                                        This action will reset everything and start the
                                        process from the beginning.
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

                        {/* زرار Void تحت Cancel */}
                        {isEditMode && (

                            <Button
                                className="w-full"
                                color="destructive"
                                onClick={handleVoidItems}  disabled={loadingVoid}
                            >
                                {loadingVoid ? "Voiding..." : "Void"}
                            </Button>
                        )}

                    </div>

                    {/* العمود الثاني: Checkout */}
                    <Button
                        className="w-1/2"
                        color="success"
                        onClick={() => setCreateOrderDialogOpen(true)}
                    >
                        Checkout
                    </Button>
                </div>
            </div>
        </>



    )
}

export default CancelOrderAlert