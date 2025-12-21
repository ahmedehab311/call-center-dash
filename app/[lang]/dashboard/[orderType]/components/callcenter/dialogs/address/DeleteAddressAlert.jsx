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
import { useEffect, useRef } from "react";
import { FiTrash2 } from "react-icons/fi";

function DeleteAddressAlert({
    handleDeleteAddress,
    lodaingEditDeletedAddress,
    address, isEditMode, open,
    setOpen,
}) {
    const okButtonRef = useRef(null);

    useEffect(() => {
        function handleEnter(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (okButtonRef.current && !okButtonRef.current.disabled) {
                    okButtonRef.current.click();
                }
            }
        }

        window.addEventListener('keydown', handleEnter);
        return () => {
            window.removeEventListener('keydown', handleEnter);
        };
    }, []);
    return (

        <AlertDialog open={open} onOpenChange={setOpen}>
            {/* <AlertDialogTrigger asChild>
                <button className={`flex items-center text-red-500 gap-[2px]  ${isEditMode ? "opacity-[0.5]" : ""}  `} disabled={isEditMode}>
                    <FiTrash2 className="text-x h-4 w-4" />
                </button>
            </AlertDialogTrigger> */}

            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        Are you absolutely sure?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will
                        permanently delete this address.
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
                        ref={okButtonRef}
                        className="bg-destructive hover:bg-destructive/80"
                        onClick={() => handleDeleteAddress(address.id)}
                        disabled={lodaingEditDeletedAddress}
                    >
                        Ok
                    </AlertDialogAction>

                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
export default DeleteAddressAlert;