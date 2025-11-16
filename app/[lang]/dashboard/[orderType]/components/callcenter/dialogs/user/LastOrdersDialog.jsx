import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
} from "@/components/ui/dialog";
import {
    Tabs,
    TabsList,
    TabsTrigger,
    TabsContent,
} from "@/components/ui/tabs";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import StatusHandler from "@/lib/StatusHandler";
import { MdAddShoppingCart } from "react-icons/md";
export default function LastOrdersDialog({
    iSLastOrderDialogOpen,
    setLastOrderDialogOpen,
    selectedUser,
    handleReorder, error, isLoading, isOnline
}) {
    const orders = [...(selectedUser?.latest_orders || [])].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);

    return (
        <Dialog open={iSLastOrderDialogOpen} onOpenChange={setLastOrderDialogOpen}>
            <DialogContent size="xl" hiddenCloseIcon={true}>
                <DialogHeader className='text-xl text-important'>Last orders</DialogHeader>
                <StatusHandler
                    isOnline={isOnline}
                    isLoading={isLoading}
                    error={error}
                    isEmpty={orders?.length === 0}
                    emptyMessage="No orders found"
                    loadingMessage="Loading orders ..."
                    errorMessage="Error loading orders "
                >
                    <Tabs
                        defaultValue={orders[0]?.id?.toString()}
                        className="w-full "
                    >
                        {/* التابات فوق */}
                        <TabsList className="flex justify-center ">
                            {orders.slice(0, 5).map((order) => (
                                <TabsTrigger
                                    key={order.id}
                                    value={order.id.toString()}
                                >
                                    {new Date(order.created_at).toLocaleDateString()}
                                </TabsTrigger>
                            ))}
                        </TabsList>

                        {/* المحتوى لكل تاب */}
                        {orders.slice(0, 5).map((order) => (
                            <TabsContent
                                key={order.id}
                                value={order.id.toString()}
                            >
                                <div className="border rounded-lg overflow-hidden">
                                    <table className="w-full text-sm">
                                        <thead className="bg-gray- text-left bg-gray-200 dark:bg-gray-800 ">
                                            <tr>

                                                <th className="p-2 text-important">Name</th>
                                                <th className="p-2 text-important">Count</th>
                                                <th className="p-2 text-important">notes</th>
                                                {/* <th className="p-2 text-right">Price</th> */}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {order.items?.map((item) => (
                                                <tr key={item.id} className="border-t">

                                                    <td className="p-2">{item.item?.size_en}  </td>
                                                    <td className="p-2">{item.count}</td>
                                                    <td className="p-2">{item.special}</td>
                                                    {/* <td className="p-2 text-right">
                                                    {parseFloat(item.total_price).toFixed(2)} EGP
                                                </td> */}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <div className="my-2 flex justify-end text-sm text-gray-600 items-end">
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button onClick={() => handleReorder(order)}>
                                                    <MdAddShoppingCart className="w-5 h-5" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent side="top">
                                                <p className="text-important">reorder</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>


                                </div>
                            </TabsContent>
                        ))}
                    </Tabs>


                </StatusHandler>

            </DialogContent>
        </Dialog>
    );
}
