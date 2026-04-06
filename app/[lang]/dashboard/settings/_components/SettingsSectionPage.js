"use client";

import { Card } from "@/components/ui/card";
import SettingsCard from "../settingsCard";
import useSettingsPageData from "../_hooks/useSettingsPageData";

export default function SettingsSectionPage({ section, title }) {
  const { settingsObj, isLoading, error, sectionCards, onSaveCard, loadingSave, BASE_URL, subdomain } = useSettingsPageData(section);

  if (isLoading) return <Card className="p-4 text-center">Loading settings...</Card>;
  if (error) return <Card className="p-4 text-center">Error loading settings</Card>;
  if (!sectionCards?.length) return <Card className="p-4 text-center">No settings found for this section.</Card>;

  return (
    <div className="space-y-4">
   
      {sectionCards.map((card) => (
        <SettingsCard
          key={card.id}
          card={card}
          settingsObj={settingsObj}
          onSave={onSaveCard}
          BASE_URL={BASE_URL}
          subdomain={subdomain}
          loading={loadingSave}
        />
      ))}
    </div>
  );
}
