import { Button } from '@/components/ui/button'

function EditWithoutVoid({ OrderDetails, handleEditOrder }) {
    return (
        <div className="flex gap-2">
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

export default EditWithoutVoid