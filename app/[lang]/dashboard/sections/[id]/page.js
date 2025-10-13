"use client";
import { useParams } from "next/navigation";
import "@/app/[lang]/dashboard/items/main.css";
import useTranslate from "@/hooks/useTranslate";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useToken } from "@/provider/TokenContext";
import { useOneSectionById, useSectionsById } from "../apisSection";
import SectionList from "@/app/[lang]/components/SectionList";
import { useEffect, useState } from "react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import toast from "react-hot-toast";
import { useBreadcrumbHistory } from "@/provider/BreadcrumbHistoryProvider";
import { useAuth } from "@/provider/TokenContext";
import { useQueryClient } from "@tanstack/react-query";
export default function SectionsForMenu({ params: { lang } }) {
  const { id } = useParams();
  // const { token } = useToken();
  const { token } = useAuth();
  const { apiBaseUrl, subdomain } = useSubdomin();
  const { updateBreadcrumbLabel } = useBreadcrumbHistory();
  const { trans } = useTranslate(lang);
  const {
    data: sections,
    isLoading,
    error,
    refetch,
  } = useSectionsById(token, apiBaseUrl, "sections", "menu_id", id);
  // for breadcrumb
  const {
    data: Menu,
    isLoading: load,
    error: err,
    refetch: ref,
  } = useOneSectionById(token, apiBaseUrl, "menus", id);

  const isOnline = useOnlineStatus();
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
  const queryClient = useQueryClient();
  const cached = queryClient.getQueryData(["OneSectionList", "menus", id]);
  useEffect(() => {
    if (cached?.name_en) {
      updateBreadcrumbLabel(`/en/dashboard/restaurant/${id}`, cached.name_en);
    }
  }, [cached, id]);
  // for breadcrumb
  useEffect(() => {
    if (Menu?.name_en) {
      updateBreadcrumbLabel(`/en/dashboard/sections/${id}`, Menu.name_en);
    }
  }, [Menu?.name_en, id]);
  return (
    <SectionList
      lang={lang}
      sections={sections}
      isLoading={isLoading}
      error={error}
      refetch={refetch}
      trans={trans}
      subdomain={subdomain}
      token={token}
      apiBaseUrl={apiBaseUrl}
      navigate="section"
      pageType="sections"
      apis='sections'
    />
  );
}
