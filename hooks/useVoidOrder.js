// hooks/useVoidOrder.js
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast"; // أو أي مكتبة توست عندك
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
    OrderDetailsItem
    , addressId, areaId, delivery_type_id, branchId, refetch
}) {
    const router = useRouter();
    const language = localStorage.getItem("language") || "en";
    const [cartItems, setCartItems] = useState([]);
    const [loadingVoid, setLoadingVoid] = useState(false);
    console.log("selectedUser", selectedUser?.user?.lookup_id);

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
                    id: item.selectedIdSize || item?.info?.id, // للـ backend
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
                // branch: (delivery_type_id || deliveryMethod === "delivery") === 2 ? branchId || savedBranch?.value : "",
                branch: !deliveryMethod
                    ? (delivery_type_id === 2 ? branchId || savedBranch?.value : "")
                    : (deliveryMethod === "pickup" ? branchId || savedBranch?.value : ""),
                restaurant: selectedRestaurantId,
                token,
                apiBaseUrl,
                isEditMode,
                orderId,
                orderCheck,
                source: "call center"
            });
            console.log("cartItems after useVoidOrder", cartItems);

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
