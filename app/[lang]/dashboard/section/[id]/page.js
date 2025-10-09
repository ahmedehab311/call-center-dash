"use client";
import "@/app/[lang]/dashboard/menus/index.css";
import "@/app/[lang]/dashboard/items/main.css";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useOneSectionById, useSectionsById } from "../../sections/apisSection";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useToken } from "@/provider/TokenContext";
import ItemsList from "@/app/[lang]/components/ItemsList";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import toast from "react-hot-toast";
import { useBreadcrumbHistory } from "@/provider/BreadcrumbHistoryProvider";
import { useAuth } from "@/provider/TokenContext";
const ItemsForSection = ({ params: { lang } }) => {
  const { token } = useAuth();

  if (process.env.NODE_ENV === "development") {
    console.log("token", token);
  }
  const { updateBreadcrumbLabel } = useBreadcrumbHistory();
  const { apiBaseUrl, subdomain } = useSubdomin();
  const { id } = useParams();
  const isOnline = useOnlineStatus();
  const {
    data: Sections,
    isLoading,
    error,
    refetch,
  } = useSectionsById(token, apiBaseUrl, "items", "section_id", id);

  // for breadcrumb
  const {
    data: Section,
    isLoading: load,
    error: err,
    refetch: ref,
  } = useOneSectionById(token, apiBaseUrl, "sections", id);

  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    if (!isOnline) {
      setWasOffline(true);
    } else if (isOnline && wasOffline) {
      toast.success("Online now!");
      refetch();
      setWasOffline(false);
    }
  }, [isOnline, wasOffline]);
  // useEffect(() => {
  //   if (id && token && apiBaseUrl) {
  //     ref();
  //   }
  // }, [id, token, apiBaseUrl]);

  
  // for breadcrumb
  useEffect(() => {
    if (Section?.name_en) {
      updateBreadcrumbLabel(`/en/dashboard/section/${id}`, Section.name_en);
    }
  }, [Section?.name_en, id]);
  return (
    <>
      <ItemsList
        lang={lang}
        Sections={Sections}
        isLoading={isLoading}
        error={error}
        refetch={refetch}
        subdomain={subdomain}
        token={token}
        apiBaseUrl={apiBaseUrl}
        subSections={true}
        navigate="item"
        pageType="items"
        enter='sizes'
        edit='item'
        apis='items'
      />
    </>
  );
};

export default ItemsForSection;
