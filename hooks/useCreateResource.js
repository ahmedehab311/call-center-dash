import { createResource } from '@/app/[lang]/dashboard/sections/apisSection';
import { useSubdomin } from '@/provider/SubdomainContext';
import { useAuth } from '@/provider/TokenContext';
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import toast from 'react-hot-toast';
export default function useCreateResource({
    resource,
    redirectTo,
    transformPayload, reset
}) {
    const { token } = useAuth();
    const { apiBaseUrl } = useSubdomin();
    const router = useRouter()

    const [loading, setLoading] = useState(false)

    const submit = async (data) => {
        setLoading(true);

        const payload = transformPayload(data)
        console.log("payload", payload);
        // try {
        //     const res = await createResource(token, apiBaseUrl, resource, payload)
        //     toast.success(
        //         res?.data?.messages?.[0] || "Added Successfully!"
        //     );
        //     if (redirectTo) router.push(redirectTo)
        //     reset?.();
        // } catch (err) {
        //     toast.error(
        //         err?.response?.data?.message ||
        //         err?.message ||
        //         "Something went wrong"
        //     );
        // } finally {
        //     setLoading(false);
        // }


    }
    return { submit, loading }
}
