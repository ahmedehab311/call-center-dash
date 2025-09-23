import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog";
import {
    Tabs,
    TabsList,
    TabsTrigger,
    TabsContent,
} from "@/components/ui/tabs";

export default function LastOrdersDialog({
    iSLastOrderDialogOpen,
    setLastOrderDialogOpen,
    selectedUser,
    handleReorder
}) {
    const orders = [...(selectedUser?.orders || [])].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);
    console.log("orders", orders);

    return (
        <Dialog open={iSLastOrderDialogOpen} onOpenChange={setLastOrderDialogOpen}>
            <DialogContent size="xl" hiddenCloseIcon={true}>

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
                                {order.order_id}
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    {/* المحتوى لكل تاب */}
                    {orders.slice(0, 5).map((order) => (
                        <TabsContent
                            key={order.id}
                            value={order.id.toString()}
                        >
                            <div className="mb-4 flex justify-between text-sm text-gray-600">
                                <p>
                                    <span className="font-semibold">Status:</span>{" "}
                                    {order.status}
                                </p>
                                <Button onClick={() => handleReorder(order)}>
                                    Reorder
                                </Button>
                                <p>
                                    <span className="font-semibold">Date:</span>{" "}
                                    {new Date(order.created_at).toLocaleString()}
                                </p>
                            </div>

                            <div className="border rounded-lg overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-500 text-left">
                                        <tr>

                                            <th className="p-2">Name</th>
                                            <th className="p-2">Count</th>
                                            <th className="p-2">note</th>
                                            <th className="p-2 text-right">Price</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {order.items?.map((item) => (
                                            <tr key={item.id} className="border-t">

                                                <td className="p-2">{item.item?.size_en} {item.item.id} </td>
                                                <td className="p-2">{item.count}</td>
                                                <td className="p-2">{item.special}</td>
                                                <td className="p-2 text-right">
                                                    {parseFloat(item.total_price).toFixed(2)} EGP
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </TabsContent>
                    ))}
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}
