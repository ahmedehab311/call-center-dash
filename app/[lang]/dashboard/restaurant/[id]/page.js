"use client";
import { useParams } from "next/navigation";
import "@/app/[lang]/dashboard/items/main.css";
import useTranslate from "@/hooks/useTranslate";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useSections } from "../../sections/apisSection";
import { useEffect, useState } from "react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import ItemsList from "@/app/[lang]/components/ItemsList";
export default function SectionsForMenu({ params: { lang } }) {
    const { id } = useParams();
    const token = localStorage.getItem("token")
    const { apiBaseUrl, subdomain } = useSubdomin();
    const { trans } = useTranslate(lang);
    const {
        data: sections,
        isLoading,
        error,
        refetch,
    } = useSections(token, apiBaseUrl, "menus", id, true);
    const isOnline = useOnlineStatus();
    const [wasOffline, setWasOffline] = useState(false);
const [isInternalLoading, setIsInternalLoading] = useState(false);
    useEffect(() => {
        if (!isOnline) {
            setWasOffline(true);
        } else if (isOnline && wasOffline) {
            toast.success("Online now!");
            refetch();
            setWasOffline(false);
        }
    }, [isOnline, wasOffline]);
    return (
        <ItemsList
            lang={lang}
            Sections={sections}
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
            enter = "sections"
          />
    );
}