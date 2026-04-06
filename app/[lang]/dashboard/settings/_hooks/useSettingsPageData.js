"use client";

import { useMemo } from "react";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useAuth } from "@/provider/TokenContext";
import { useSections } from "../../sections/apisSection";
import useUpdateResourceWithoutId from "@/hooks/editApis/useUpdateResourceWithoutId";
import { SETTINGS_CARDS } from "../settingsConfig";
import { BASE_URL } from "@/api/BaseUrl";

export default function useSettingsPageData(section) {
  const { token } = useAuth();
  const { apiBaseUrl, subdomain } = useSubdomin();

  const { data, isLoading, error, refetch } = useSections(token, apiBaseUrl, "settings");

  const { submit, loading: loadingSave } = useUpdateResourceWithoutId({
    refetch,
    transformPayload: (payload) => payload,
  });

  const sectionCards = useMemo(
    () => SETTINGS_CARDS.filter((card) => card.section === section),
    [section]
  );

  const onSaveCard = (_cardId, payload) => submit(payload);

  return {
    settingsObj: data || {},
    isLoading,
    error,
    sectionCards,
    onSaveCard,
    loadingSave,
    BASE_URL,
    subdomain,
  };
}
