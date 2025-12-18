import { createResource } from '@/app/[lang]/dashboard/sections/apisSection';
import { useSubdomin } from '@/provider/SubdomainContext';
import { useAuth } from '@/provider/TokenContext';
import { useRouter } from 'next/navigation'
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
export default function useCreateResource({
    resource,
    redirectTo,
    transformPayload, reset
}) {
    const { token } = useAuth();
    const { apiBaseUrl } = useSubdomin();
    const router = useRouter()

    const mutation = useMutation({
        mutationFn: async (data) => {
            const payload = transformPayload(data);
            return createResource(token, apiBaseUrl, resource, payload);
        },

        onSuccess: (res) => {
            toast.success(
                res?.data?.messages?.[0] || 'Added Successfully!'
            );

            reset?.();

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


    return {
        submit: mutation.mutate,
        loading: mutation.isPending,
    }
}
