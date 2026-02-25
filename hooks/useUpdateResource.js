import { updateResource } from '@/app/[lang]/dashboard/sections/apisSection';
import { useSubdomin } from '@/provider/SubdomainContext';
import { useAuth } from '@/provider/TokenContext';
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import toast from 'react-hot-toast';
import { useMutation } from '@tanstack/react-query';

export default function useUpdateResource({
    resource,
    redirectTo,
    transformPayload, refetch, id
}) {
    const { token } = useAuth();
    const { apiBaseUrl } = useSubdomin();
    const router = useRouter()

    const mutation = useMutation({
        mutationFn: async (data) => {
            const payload = transformPayload(data);
            console.log("payload", payload);

            return updateResource(token, apiBaseUrl, resource, id, payload);
        },

        onSuccess: (res) => {
            toast.success(
                res?.data?.messages?.[0] || 'updated Successfully!'
            );

            refetch?.();

            if (redirectTo) {
                router.push(redirectTo);
            }
        },

        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                err?.message ||
                'Something went wrong'
            );
        },
    });

    return { submit: mutation.mutateAsync, loading: mutation.isPending }
}
