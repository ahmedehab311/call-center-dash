    import { useQuery,keepPreviousData  } from "@tanstack/react-query";
    import { fetchReport } from "./reportFetcher";
    import { normalizeFilters } from "@/app/[lang]/dashboard/reports/components/utils/filterUtils";


export function useReportQuery({
  endpoint,
  filters,
  enabled = true,
  extraParams = {},
  refetchKey = 0, 
}) {
  const normalized = normalizeFilters(filters);
  return useQuery({
    queryKey: ["report", endpoint, normalized, extraParams, refetchKey], 
    enabled: enabled && !!endpoint,
    queryFn: () =>
      fetchReport({
        endpoint,
        filters: normalized,
        extraParams,
      }),
    placeholderData: keepPreviousData,
    staleTime: 60000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}