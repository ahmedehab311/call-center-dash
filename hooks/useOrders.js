import { fetchOrders } from '@/app/[lang]/dashboard/ordersForDashboard/apisOrders';
import { useQuery } from '@tanstack/react-query';

export const useOrders = (token, apiBaseUrl, dayNumber) => {
    const safeFrom = Number.isFinite(Number(dayNumber)) ? Number(dayNumber) : 1;

    const enabled = Boolean(apiBaseUrl) && Boolean(token);

    return useQuery({
        queryKey: ["ordersList", apiBaseUrl, safeFrom],
        queryFn: () => fetchOrders(token, apiBaseUrl, safeFrom),
        enabled,
        refetchOnReconnect: true,
    });
};
export const useBranches = (token, selectedRestaurantId,selectedAddress , apiBaseUrl) => {
    // const safeFrom = Number.isFinite(Number(dayNumber)) ? Number(dayNumber) : 1;

    const enabled = Boolean(apiBaseUrl) && Boolean(token) && Boolean(selectedRestaurantId);

    return useQuery({
        queryKey: ["BranchesList", selectedRestaurantId, selectedAddress?.area, apiBaseUrl],
        queryFn: () =>
            fetchBranches(
                selectedRestaurantId,
                selectedAddress?.area,
                token,
                apiBaseUrl
            ),
        enabled: enabled,
        retry: false,
        refetchOnReconnect: true,
        refetchOnWindowFocus: false,
        refetchOnMount: false
    });
};