
"use client";
import { Card } from "@/components/ui/card";
import "@/app/[lang]/dashboard/items/main.css";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useAuth } from "@/provider/TokenContext";
import { useSections } from "../sections/apisSection";
import SettingsCard from "./settingsCard";
import { SETTINGS_CARDS } from "./settingsConfig";
import { BASE_URL } from "@/api/BaseUrl";
import useUpdateResourceWithoutId from "@/hooks/editApis/useUpdateResourceWithoutId";
import StatusHandler from "@/lib/StatusHandler";
function settings({ params: { lang } }) {
  const { token } = useAuth();
  const { apiBaseUrl, subdomain } = useSubdomin();

  const {
    data: settings,
    isLoading,
    error,
    refetch,
  } = useSections(token, apiBaseUrl, "settings");


  console.log("settings", settings);
  const { submit, loading } = useUpdateResourceWithoutId({
    refetch,
    transformPayload: (data) => data,
  });

  const onSaveCard = (_cardId, payload) => submit(payload);
  if (isLoading) return <Card className="p-4 text-center">Loading settings...</Card>;
  if (error) return <Card className="p-4 text-center">Error loading settings</Card>;

  return (
    <div className="space-y-4">
      {SETTINGS_CARDS.map((card) => (
        <SettingsCard
          key={card.id}
          card={card}
          settingsObj={settings || {}}
          onSave={onSaveCard}
          BASE_URL={BASE_URL}
          subdomain={subdomain}
          loading={loading}
        />
      ))}
    </div>


  );
}

export default settings