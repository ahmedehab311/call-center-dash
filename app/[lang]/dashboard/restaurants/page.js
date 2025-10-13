"use client";

import "@/app/[lang]/dashboard/menus/index.css";
import "@/app/[lang]/dashboard/items/main.css";
import { useSections } from "@/app/[lang]/dashboard/sections/apisSection";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useToken } from "@/provider/TokenContext";
import ItemsList from "@/app/[lang]/components/ItemsList";
import { useState } from "react";
import { useAuth } from "@/provider/TokenContext";
const Restaurants = ({ params: { lang } }) => {
  const { token } = useAuth();
  const { apiBaseUrl, subdomain } = useSubdomin();

  // const [restaurants, setRestaurants] = useState([]);
  // const [loading, setLoading] = useState(false);
  // const [error, setError] = useState(null);

  const {
    data: restaurants,
    isLoading,
    error,
    refetch,
  } = useSections(token && apiBaseUrl ? token : null, apiBaseUrl, "restaurants");
  // useEffect(() => {
  //   if (!token || !apiBaseUrl || !name) return;

  //   const fetchSections = async () => {
  //     try {
  //       setLoading(true);
  //       setError(null);

  //       const res = await axios.get(`/api/sections`, {
  //         params: {
  //           apiBaseUrl,
  //           token,
  //           name,
  //           systemName: "demo", // أو أي قيمة أنت بتستخدمها
  //         },
  //       });

  //       const data = res.data;

  //       if (
  //         typeof data?.message === "string" &&
  //         data.message.toLowerCase().includes("invalid token")
  //       ) {
  //         throw new Error("Invalid token");
  //       }

  //       setRestaurants(data.response?.data || []);
  //     } catch (err) {
  //       console.error("Error fetching menu:", err);
  //       setError(err.message || "Error fetching menu");
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchSections();
  // }, [token, apiBaseUrl, name]);
  const [isInternalLoading, setIsInternalLoading] = useState(false);
  return (
    <ItemsList
      lang={lang}
      Sections={restaurants}
      isLoading={isLoading}
      error={error}
      refetch={refetch}
      subdomain={subdomain}
      token={token}
      apiBaseUrl={apiBaseUrl}
      subSections={false}
      isInternalLoading={isInternalLoading}
      setIsInternalLoading={setIsInternalLoading}
      navigate="restaurant"
      pageType="restaurants"
      enter="restaurant"
      edit='restaurant'
      apis="restaurants"
    />
  );
};

export default Restaurants;
