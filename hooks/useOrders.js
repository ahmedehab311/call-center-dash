import { fetchOrders } from '@/app/[lang]/dashboard/ordersTypes/apisOrders';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';

// Hook الأوردات
export const useOrders = (token, filters, apiBaseUrl) => {
    return useQuery({
        queryKey: ["ordersList", filters], // الكي بيتغير مع كل فلتر عشان يعمل refetch تلقائي
        queryFn: () => fetchOrders(token, filters),
        enabled: !!token,
        retry: false,
        // التعامل مع حالات التوكن المنتهي أو الداتا
        meta: {
            onSuccess: (data) => {
                // ملاحظة: في النسخ الجديدة من React Query، الـ onSuccess بقت بتتحط في الـ QueryClient
                // لكن لو شغال بنسخة قديمة (v4) حطها هنا.
            }
        }
    });
};

// // Hook البرانشات (للسيليكت)
// export const useBranches = (token) => {
//     return useQuery({
//         queryKey: ["branches"],
//         queryFn: () => fetchBranches(token),
//         enabled: !!token,
//         staleTime: 1000 * 60 * 60, // البرانشات مش بتتغير كتير، فبنخليها Cache لمدة ساعة
//     });
// };