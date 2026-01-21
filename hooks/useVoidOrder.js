// hooks/useVoidOrder.js
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { createOrder } from "@/app/[lang]/dashboard/[orderType]/apICallCenter/apisUser";
import { useRouter } from "next/navigation";

export function useVoidOrder({
    selectedUser,
    selectedAddress,
    deliveryMethod,
    savedBranch,
    selectedRestaurantId,
    token,
    apiBaseUrl,
    isEditMode,
    orderId,
    orderCheck,
    userId,
    status,
    addressId,
    areaId,
    delivery_type_id,
    branchId,
    OrderDetailsItem,
    refetch
}) {
    const router = useRouter();
    const language = localStorage.getItem("language") || "en";
    const [cartItems, setCartItems] = useState([]);
    const [loadingVoid, setLoadingVoid] = useState(false);

    console.log("cartItems useVoidOrder", cartItems);
    console.log("OrderDetailsItem", OrderDetailsItem);

    useEffect(() => {
        if (OrderDetailsItem?.length > 0) {
            const formatted = OrderDetailsItem.map((item) => {
                let condiments = [];

                if (
                    isEditMode &&
                    Array.isArray(item.size_condiments) &&
                    item.size_condiments.length > 0
                ) {
                    condiments = item.size_condiments.map((cond) => ({
                        id: cond.condiment_id,
                        price: parseFloat(cond.price),
                        count: cond.count || 1,
                    }));
                } else {
                    condiments = [
                        ...(item.selectedoption || []).map((option) => ({
                            id: option.id,
                            price: parseFloat(option.price),
                            count: option.quantity || 1,
                        })),
                        ...(item.selectedExtras || []).map((extra) => ({
                            id: extra.id,
                            price: parseFloat(extra.price),
                            count: extra.quantity || 1,
                        })),
                        ...(item.selectedMainExtras || []).map((extra) => ({
                            id: extra.id,
                            price: parseFloat(extra.price),
                            count: extra.quantity || 1,
                        })),
                    ];
                }

                return {
                    id: item.item,
                    choices: [],
                    condiments,
                    count: item.quantity || item.count || 1,
                    special: item.note || item.special || "",
                };
            });

            setCartItems(formatted);
        }
    }, [OrderDetailsItem, isEditMode]);



    const handleVoidItems = async () => {
        setLoadingVoid(true);

        const voidedItems = cartItems.map((item) => ({
            ...item,
            quantity: 0,
            count: 0,
            total: 0,
        }));
        
        // console.log("voidedItems", cartItems);
        setCartItems(voidedItems);

        try {
            await createOrder({
                lookupId: selectedUser?.user?.lookup_id || userId,
                address: selectedAddress?.id || addressId,
                area: selectedAddress?.area || areaId,
                payment: 1,
                delivery_type: deliveryMethod ? (deliveryMethod === "delivery" ? 1 : 2) : delivery_type_id,
                items: voidedItems,
                lat: 0,
                lng: 0,
                branch: !deliveryMethod
                    ? (delivery_type_id === 2 ? branchId || savedBranch?.value : "")
                    : (deliveryMethod === "pickup" ? branchId || savedBranch?.value : ""),
                restaurant: selectedRestaurantId,
                token,
                apiBaseUrl,
                isEditMode,
                orderId,
                orderCheck,
                source: "call center",
                status
            });
 
            console.log("voidedItems", voidedItems);

            toast.success("Void order sent successfully");
            router.push(`/${language}/dashboard`);
            if (refetch) {
                await refetch()
            }

        } catch (error) {
            console.error("خطأ في إرسال void order:", error);
            toast.error("فشل في إرسال void order");
        } finally {
            if (refetch) {
                await refetch()
            }
            setLoadingVoid(false);
        }
    };

    return { cartItems, setCartItems, handleVoidItems, loadingVoid };
}
