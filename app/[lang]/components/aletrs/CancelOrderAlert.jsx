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
function CancelOrderAlert({ handleCacelOrder, setCreateOrderDialogOpen, handleVoidItems, isEditMode, loadingVoid }) {
    return (
        <>
            <div className="flex flex-col gap-3 mt-2">
                <Button
                    className="w-full"
                    color="success"
                    onClick={() => setCreateOrderDialogOpen(true)}
                >
                    Checkout
                </Button>

                <div className=" flex gap-3 w-full  ">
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

                    <AlertDialog className="flex-1">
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
                                    color="info"
                                    // className="text-gray-800 dark:text-gray-200 border-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700"
                                >
                                    Cancel
                                </AlertDialogCancel>
                                <AlertDialogAction
                                    className="bg-red-600 hover:bg-red-500 text-white"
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

export default CancelOrderAlert

// <AlertDialog className="flex-1">
//                     <AlertDialogTrigger asChild>
//                         {isEditMode && (
//                             <Button
//                                 className="w-full"
//                                 color="destructive"
//                                 disabled={loadingVoid}
//                             >
//                                 {loadingVoid ? "Voiding..." : "Void"}
//                             </Button>
//                         )}
//                     </AlertDialogTrigger>
//                     <AlertDialogContent className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200">
//                         <AlertDialogHeader>
//                             <AlertDialogTitle className="text-gray-800 dark:text-gray-200">
//                                 Are you absolutely sure?
//                             </AlertDialogTitle>
//                             <AlertDialogDescription className="text-gray-600 dark:text-gray-400">
//                                 This action cannot be undone. The entire order will be voided and
//                                 cannot be recovered.
//                             </AlertDialogDescription>
//                         </AlertDialogHeader>
//                         <AlertDialogFooter>
//                             <AlertDialogCancel
//                                 type="button"
//                                 variant="outline"
//                                 className="text-gray-800 dark:text-gray-200 border-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700"
//                             >
//                                 Cancel
//                             </AlertDialogCancel>
//                             <AlertDialogAction
//                                 className="bg-red-600 hover:bg-red-500 text-white"
//                                 onClick={handleVoidItems}

//                             >
//                                 Ok
//                             </AlertDialogAction>
//                         </AlertDialogFooter>
//                     </AlertDialogContent>
//                 </AlertDialog>