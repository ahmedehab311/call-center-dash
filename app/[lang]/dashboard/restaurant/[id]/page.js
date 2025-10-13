"use client";
import { useParams } from "next/navigation";
import "@/app/[lang]/dashboard/items/main.css";
import useTranslate from "@/hooks/useTranslate";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useOneSectionById, useSectionsById } from "../../sections/apisSection";
import { useEffect, useState } from "react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import ItemsList from "@/app/[lang]/components/ItemsList";
import { useBreadcrumbHistory } from "@/provider/BreadcrumbHistoryProvider";
import { useAuth } from "@/provider/TokenContext";
import { useQueryClient } from "@tanstack/react-query";
export default function RestaurantsForMenu({ params: { lang } }) {
    const { id } = useParams();
    const { token } = useAuth();
    const { apiBaseUrl, subdomain } = useSubdomin();
    const { updateBreadcrumbLabel } = useBreadcrumbHistory();
    const { trans } = useTranslate(lang);
    const {
        data: Restaurants,
        isLoading,
        error,
        refetch,
    } = useSectionsById(token, apiBaseUrl, "menus", "restaurant_id", id);

    // for breadcrumb
    const {
        data: Restaurant,
        isLoading: load,
        error: err,
        refetch: ref,
    } = useOneSectionById(token, apiBaseUrl, "restaurants", id);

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
    // for breadcrumb
    // useEffect(() => {

    //     if (Restaurant?.name_en) {
    //         updateBreadcrumbLabel(`/en/dashboard/restaurant/${id}`, Restaurant.name_en);
    //     }
    // }, [Restaurant?.name_en, id]);

    useEffect(() => {
        if (Restaurant?.name_en) {
            updateBreadcrumbLabel(`/en/dashboard/restaurant/${id}`, Restaurant.name_en);
            // Cache the label for future visits
            localStorage.setItem(`breadcrumb_label_${id}`, Restaurant.name_en);
        }
    }, [Restaurant?.name_en, id]);

    useEffect(() => {
        const cachedLabel = localStorage.getItem(`breadcrumb_label_${id}`);
        if (cachedLabel) {
            updateBreadcrumbLabel(`/en/dashboard/restaurant/${id}`, cachedLabel);
        }
    }, [id]);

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
            isDefaultForMenu={true}
            navigate="restaurant"
            edit='menu'
            pageType="restaurants"
            apis="menus"
            enter="sections"
        />
    );
}