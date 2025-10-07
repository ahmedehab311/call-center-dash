"use client";
import { useEffect } from "react";
import { useOneSectionById } from "@/app/[lang]/dashboard/sections/apisSection";
import { useBreadcrumbHistory } from "@/provider/BreadcrumbHistoryProvider";

export const useBreadcrumbUpdaterById = (token, apiBaseUrl, name, id) => {
    const { updateBreadcrumbLabel } = useBreadcrumbHistory();

    const {
        data: itemData,
        isLoading,
        error,
        refetch,
    } = useOneSectionById(token, apiBaseUrl, name, id);
    console.log("itemData useBreadcrumbUpdaterById", itemData);

    useEffect(() => {
        if (itemData?.name_en) {
            updateBreadcrumbLabel(`/en/dashboard/${name}/${id}`, itemData.name_en);
        }
    }, [itemData?.name_en, id, name,breadcrumbs]);
    return { itemData, isLoading, error, refetch };
};
