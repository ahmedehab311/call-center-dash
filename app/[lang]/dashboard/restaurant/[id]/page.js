"use client";
import { useParams } from "next/navigation";
import "@/app/[lang]/dashboard/items/main.css";
import useTranslate from "@/hooks/useTranslate";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useSectionsById } from "../../sections/apisSection";
import { useEffect, useState } from "react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import ItemsList from "@/app/[lang]/components/ItemsList";
export default function RestaurantsForMenu({ params: { lang } }) {
    const { id } = useParams();
    const token = localStorage.getItem("token")
    const { apiBaseUrl, subdomain } = useSubdomin();
    const { trans } = useTranslate(lang);
    const {
        data: Restaurants,
        isLoading,
        error,
        refetch,
    } = useSectionsById(token, apiBaseUrl, "menus", "restaurant_id", id);

    // console.log("Restaurants", Restaurants);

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
            Sections={Restaurants}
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
            edit='menu'
            pageType="restaurants"
            enter="sections"
        />
    );
}