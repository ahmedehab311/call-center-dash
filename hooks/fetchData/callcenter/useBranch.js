import { useQuery } from "@tanstack/react-query";
import { fetchBranches } from "@/app/[lang]/dashboard/[orderType]/apICallCenter/ApisCallCenter";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useAuth } from "@/provider/TokenContext";

export function useBranchesFetch({ restaurantId, areaId }) {
  const { apiBaseUrl } = useSubdomin();
  const { token } = useAuth();

  const query = useQuery({
    queryKey: ["BranchesList", restaurantId, areaId, apiBaseUrl, token],
    queryFn: () => fetchBranches(restaurantId, areaId, token, apiBaseUrl),
    enabled: !!apiBaseUrl && !!token && !!restaurantId && !!areaId,
    retry: false,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: 5 * 60 * 1000,
  });

  const branchesArray = Array.isArray(query.data)
    ? query.data
    : (query.data?.branches || query.data?.data || []);

  const branchOptions =
    branchesArray?.map((b) => ({
      value: b.id,
      label: b.name_en || b.name_ar,
    })) || [];

  return {
    branches: branchesArray || [],
    branchOptions,
    ...query,
  };
}