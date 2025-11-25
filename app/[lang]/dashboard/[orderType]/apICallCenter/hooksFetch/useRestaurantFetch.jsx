import { useQuery } from "@tanstack/react-query";
import React from "react";
import { fetchRestaurantsList } from "../ApisCallCenter";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useAuth } from "@/provider/TokenContext";
function useRestaurantFetch() {
  const { apiBaseUrl } = useSubdomin();
   const { token } = useAuth();

  const {
    data: dataRestaurants,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["RestaurantsList"],
    queryFn: () => fetchRestaurantsList(token, apiBaseUrl),
    enabled: !!token,
  });

  const restaurantOptions =
    dataRestaurants?.map(({ id, res_name_en }) => ({
      value: id,
      label: res_name_en,
    })) || [];

  return { restaurantOptions, isLoading, error };
}

export default useRestaurantFetch;
