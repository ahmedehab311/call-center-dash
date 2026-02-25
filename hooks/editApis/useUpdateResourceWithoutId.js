import { updateResourceWithoutId } from '@/app/[lang]/dashboard/sections/apisSection';
import { useSubdomin } from '@/provider/SubdomainContext';
import { useAuth } from '@/provider/TokenContext';
import toast from 'react-hot-toast';
import { useMutation } from '@tanstack/react-query';

export default function useUpdateResourceWithoutId({ transformPayload, refetch }) {
    const { token } = useAuth();
    const { apiBaseUrl } = useSubdomin();

    const mutation = useMutation({
        mutationFn: async (data) => {
            const payload = transformPayload ? transformPayload(data) : data;
            console.log("payload", payload);
            return updateResourceWithoutId(token, apiBaseUrl, "settings", payload);
        },

        onSuccess: async (res) => {
            toast.success(res?.data?.messages?.[0] || "Updated Successfully!");
            await refetch?.();
        },

        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                err?.message ||
                "Something went wrong"
            );
        },
    });

    return {
        submit: mutation.mutateAsync,
        loading: mutation.isPending,
    };
}