"use client";

import "@/app/[lang]/dashboard/menus/index.css";
import "@/app/[lang]/dashboard/items/main.css";
import { fetchAllSections, useSections } from "@/app/[lang]/dashboard/sections/apisSection";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useToken } from "@/provider/TokenContext";
import ItemsList from "@/app/[lang]/components/ItemsList";
import { useAuth } from "@/provider/TokenContext";
import { useState } from "react";
const Items = ({ params: { lang } }) => {
  const { token } = useAuth();
  const { apiBaseUrl, subdomain } = useSubdomin();
  const {
    data: Sections,
    isLoading,
    error,
    refetch,
  } = useSections(token && apiBaseUrl ? token : null, apiBaseUrl, "items");
  const [isInternalLoading, setIsInternalLoading] = useState(false);
  // const [Menus, setMenus] = useState([]);
  // const [isLoading, setIsLoading] = useState(false);
  // const [error, setError] = useState(null);
  // console.log("Menus", Menus);

  // useEffect(() => {
  //   if (!token || !apiBaseUrl) return;

  //   const getMenus = async () => {
  //     setIsLoading(true);
  //     setError(null);

  //     try {
  //       const data = await fetchAllSections(token, apiBaseUrl, "items");
  //       setMenus(data);
  //     } catch (err) {
  //       setError(err.message || "Error fetching items");
  //     } finally {
  //       setIsLoading(false);
  //     }
  //   };

  //   getMenus();
  // }, [token, apiBaseUrl]);
  // const refetch = () => {
  //   if (token && apiBaseUrl) {
  //     fetchAllSections(token, apiBaseUrl, "items")
  //       .then(setMenus)
  //       .catch((err) => setError(err.message));
  //   }
  // };
  return (
    <ItemsList
      lang={lang}
      Sections={Sections}
      isLoading={isLoading}
      error={error}
      refetch={refetch}
      subdomain={subdomain}
      token={token}
      apiBaseUrl={apiBaseUrl}
      subSections={false}
      isInternalLoading={isInternalLoading}
      setIsInternalLoading={setIsInternalLoading}
      navigate="item"
      pageType="items"
      enter="sizes"
      apis='items'
      edit='item'
    />
  );
};

export default Items;
