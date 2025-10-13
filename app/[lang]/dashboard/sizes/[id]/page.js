"use client";
import SectionList from "@/app/[lang]/components/SectionList";
import { useParams } from "next/navigation";
import { useSubdomin } from "@/provider/SubdomainContext";
import useTranslate from "@/hooks/useTranslate";
import { useToken } from "@/provider/TokenContext";
import { useOneSectionById, useSectionsById } from "../../sections/apisSection";
import { useEffect } from "react";
import { useBreadcrumbHistory } from "@/provider/BreadcrumbHistoryProvider";
import { useAuth } from "@/provider/TokenContext";
export default function SizeForItem({ params: { lang } }) {
  const { id } = useParams();
  // const { token } = useToken();
  const { token } = useAuth();

  // if (process.env.NODE_ENV === "development") {
  //   console.log("token", token);
  // }
  const { apiBaseUrl, subdomain } = useSubdomin();
  const { updateBreadcrumbLabel } = useBreadcrumbHistory();
  const { trans } = useTranslate(lang);
  const {
    data: Sizes,
    isLoading,
    error,
    refetch,
  } = useSectionsById(token, apiBaseUrl, "sizes", "item_id", id);
  const {
    data: Item,
    isLoading: load,
    error: err,
    refetch: ref,
  } = useOneSectionById(token, apiBaseUrl, "items", id);


  useEffect(() => {
    if (Item?.name_en) {
      updateBreadcrumbLabel(`/en/dashboard/sizes/${id}`, Item.name_en);
    }
  }, [Item?.name_en, id]);
  return (
    <SectionList
      lang={lang}
      sections={Sizes}
      isLoading={isLoading}
      error={error}
      refetch={refetch}
      trans={trans}
      subdomain={subdomain}
      token={token}
      apiBaseUrl={apiBaseUrl}
      navigate="size"
      pageType="sizes"
      edit='size'
      apis='sizes'
    />
  );
}
