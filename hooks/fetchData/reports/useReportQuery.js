import { useCallback, useEffect, useRef, useState } from "react";

/**
 * usage:
 * const { data, isLoading, error, refetch } = useReportQuery({
 *   enabled: hasApplied,
 *   queryFn: ({signal}) => fetchSomething({ ... }),
 *   deps: [appliedFilters, currentPage, limit],
 * })
 */
export function useReportQuery({ enabled = true, queryFn, deps = [] }) {
    const [data, setData] = useState(null);
    const [isLoading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const abortRef = useRef(null);

    const run = useCallback(async () => {
        if (!enabled) return;

        // cancel previous
        if (abortRef.current) abortRef.current.abort();
        const controller = new AbortController();
        abortRef.current = controller;

        setLoading(true);
        setError(null);

        try {
            const res = await queryFn({ signal: controller.signal });
            setData(res);
        } catch (e) {
            if (e?.name !== "AbortError") setError(e);
        } finally {
            setLoading(false);
        }
    }, [enabled, queryFn]);

    useEffect(() => {
        run();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [run, ...deps]);

    return { data, isLoading, error, refetch: run };
}