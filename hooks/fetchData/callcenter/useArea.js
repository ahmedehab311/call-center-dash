import { useQuery } from "@tanstack/react-query";
import { fetchAreas } from "@/app/[lang]/dashboard/[orderType]/apICallCenter/apisUser";
import { useSubdomin } from "@/provider/SubdomainContext";

export function useAreasFetch() {
  const { apiBaseUrl } = useSubdomin();

  const query = useQuery({
    queryKey: ["AreasList", apiBaseUrl],
    queryFn: () => fetchAreas(apiBaseUrl),
    enabled: !!apiBaseUrl,
    retry: false,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: 5 * 60 * 1000,
  });

  const areaOptions =
    query.data?.map((area) => ({
      value: area.id,
      label: area.name_en || area.name_ar || area.area_name_en || area.area_name_ar || area.name,
    })) || [];

  return {
    areas: query.data || [],
    areaOptions,
    ...query,
  };
}