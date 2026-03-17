    import { useQuery } from "@tanstack/react-query";
    import { fetchReport } from "./reportFetcher";
    import { normalizeFilters } from "@/app/[lang]/dashboard/reports/components/filterUtils";
    export function useReportQuery({
        endpoint,
        filters,
        enabled = true,
        limit = 100,
        offset = 0,
        extraParams = {},
    }) {
        const normalized = normalizeFilters(filters);

        return useQuery({
            queryKey: ["report", endpoint, normalized, limit, offset, extraParams],
            enabled: enabled && !!endpoint,
            queryFn: () =>
                fetchReport({
                    endpoint,
                    filters: normalized,
                    limit,
                    offset,
                    extraParams,
                }),
            staleTime: 60000,
            refetchOnWindowFocus: false,
            retry: 1,
        });
    }