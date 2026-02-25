// import { useQuery } from "@tanstack/react-query";
// import React from "react";
// import { fetchRestaurantsList } from "../ApisCallCenter";
// import { useSubdomin } from "@/provider/SubdomainContext";
// import { useAuth } from "@/provider/TokenContext";
// function useRestaurantFetch() {
//   const { apiBaseUrl } = useSubdomin();
//    const { token } = useAuth();

//   const {
//     data: dataRestaurants,
//     isLoading,
//     error,
//   } = useQuery({
//  queryKey: ["RestaurantsList", apiBaseUrl, token],
//     queryFn: () => fetchRestaurantsList(token, apiBaseUrl),
//     enabled: !!token,
//   });

//   const restaurantOptions =
//     dataRestaurants?.map(({ id, res_name_en }) => ({
//       value: id,
//       label: res_name_en,
//     })) || [];

//   return { restaurantOptions, isLoading, error };
// }

// export default useRestaurantFetch;

import { useQuery } from "@tanstack/react-query";
import { fetchRestaurantsList } from "../ApisCallCenter";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useAuth } from "@/provider/TokenContext";

export function useRestaurantFetch() {
  const { apiBaseUrl } = useSubdomin();
  const { token } = useAuth();

  const query = useQuery({
    queryKey: ["restaurants", apiBaseUrl, token],
    queryFn: () => fetchRestaurantsList(token, apiBaseUrl),
    enabled: !!token && !!apiBaseUrl,
    staleTime: 5 * 60 * 1000, 
  });

  const options =
    query.data?.map(({ id, res_name_en, res_name_ar }) => ({
      value: id,
      label: res_name_en || res_name_ar,
    })) || [];

  return {
    restaurants: query.data || [],
    restaurantOptions: options,
    ...query,
  };
}