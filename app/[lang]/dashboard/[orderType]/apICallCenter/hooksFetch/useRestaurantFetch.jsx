import { useQuery } from "@tanstack/react-query";
import React from "react";
import { fetchRestaurantsList } from "../ApisCallCenter";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useAuth } from "@/provider/TokenContext";
function useRestaurantFetch() {
  const { apiBaseUrl } = useSubdomin();
   const { token } = useAuth();
 
   if (process.env.NODE_ENV === "development") {
     console.log("token", token);
   }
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

  return { restaurantOptions };
}

export default useRestaurantFetch;
