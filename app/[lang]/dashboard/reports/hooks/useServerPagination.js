import { useReportQuery } from "@/hooks/fetchData/reports/useReportQuery";
import { useState, useEffect } from "react";

export function useServerPagination({
  endpoint,
  appliedFilters,
  hasApplied,
  refetchKey,
  pageSize = 10,
  itemsKey = "items",
}) {
  const [currentPage, setCurrentPage] = useState(0);

  const appliedPageSize = Number(appliedFilters?.limit) || pageSize;

  const { data, isLoading, isFetching, error, refetch } = useReportQuery({
    endpoint,
    filters: appliedFilters ?? {},
    enabled: hasApplied,
    useLegacyPagination: false,
    extraParams: {
      page: currentPage + 1,
      page_size: appliedPageSize,
    },
    refetchKey,
  });

  const items = data?.[itemsKey] ?? [];
  const pageCount = Number(data?.total_pages ?? 1);
  const totalCount = Number(data?.total_results ?? 0);

  useEffect(() => {
    if (data && currentPage > pageCount - 1) {
      setCurrentPage(0);
    }
  }, [data, currentPage, pageCount]);

  return {
    data,
    items,
    pageCount,
    totalCount,
    currentPage,
    setCurrentPage,
    isLoading,
    isFetching,
    error,
    refetch,
  };
}