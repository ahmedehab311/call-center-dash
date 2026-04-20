    import { useQuery,keepPreviousData  } from "@tanstack/react-query";
    import { fetchReport } from "./reportFetcher";
    import { normalizeFilters } from "@/app/[lang]/dashboard/reports/components/filterUtils";

// export function useReportQuery({
//   endpoint,
//   filters,
//   enabled = true,
//   extraParams = {},
// }) {
//   const normalized = normalizeFilters(filters);

//   return useQuery({
//     queryKey: ["report", endpoint, normalized, extraParams],
//     enabled: enabled && !!endpoint,
//     queryFn: () =>
//       fetchReport({
//         endpoint,
//         filters: normalized,
//         extraParams,
//       }),
//     placeholderData: keepPreviousData,
//     staleTime: 60000,
//     refetchOnWindowFocus: false,
//     retry: 1,
//   });
// }
export function useReportQuery({
  endpoint,
  filters,
  enabled = true,
  extraParams = {},
  refetchKey = 0, // ← جديد
}) {
  const normalized = normalizeFilters(filters);
  return useQuery({
    queryKey: ["report", endpoint, normalized, extraParams, refetchKey], // ← أضفه هنا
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