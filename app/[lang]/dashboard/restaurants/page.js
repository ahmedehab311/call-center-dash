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

  if (process.env.NODE_ENV === "development") {
    console.log("token", token);
  }
  const { apiBaseUrl, subdomain } = useSubdomin();
  const {
    data: restaurants,
    isLoading,
    error,
    refetch,
  } = useSections(token && apiBaseUrl ? token : null, apiBaseUrl, "restaurants");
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
