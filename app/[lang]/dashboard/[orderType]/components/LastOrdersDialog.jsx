import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog"; // حسب الباث عندك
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
}) {
    const orders = selectedUser?.orders || [];
    console.log("selectedUser", selectedUser);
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
                                <p>
                                    <span className="font-semibold">Date:</span>{" "}
                                    {new Date(order.created_at).toLocaleString()}
                                </p>
                            </div>

                            <div className="border rounded-lg overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-100 text-left">
                                        <tr>
                                        
                                            <th className="p-2">Name</th>
                                            <th className="p-2">Count</th>
                                            <th className="p-2 text-right">Price</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {order.items?.map((item) => (
                                            <tr key={item.id} className="border-t">
                                               
                                                <td className="p-2">{item.item?.size_en}</td>
                                                <td className="p-2">{item.count}</td>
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
