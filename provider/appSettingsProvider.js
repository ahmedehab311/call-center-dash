"use client";

import { createContext, useContext, useMemo } from "react";
import { useAuth } from "@/provider/TokenContext";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useSections } from "@/app/[lang]/dashboard/sections/apisSection";
const AppSettingsContext = createContext(null);

export function AppSettingsProvider({ children }) {
    const { token } = useAuth();
    const { apiBaseUrl } = useSubdomin();

    const {
        data,
        isLoading,
        error,
        refetch,
    } = useSections(token, apiBaseUrl, "settings");

    const settings =
        data?.response?.data ??
        data?.data ??
        data ??
        {};

    const fractionDigitsRaw = settings?.fraction_digits;

    const fractionDigits =
        fractionDigitsRaw === null ||
            fractionDigitsRaw === undefined ||
            fractionDigitsRaw === ""
            ? 2
            : Number(fractionDigitsRaw);

    const value = useMemo(() => {
        const safeFractionDigits = Number.isFinite(fractionDigits)
            ? fractionDigits
            : 2;

        const currency = settings?.currency || "EGP";

        // const formatNumber = (n, options = {}) => {
        //     const x = Number(n ?? 0);

        //     return x.toLocaleString("en-US", {
        //         minimumFractionDigits: options.minimumFractionDigits ?? 0,
        //         maximumFractionDigits:
        //             options.maximumFractionDigits ?? safeFractionDigits,
        //     });
        // };
        const formatNumber = (n) => {
            const x = Number(n ?? 0);

            return x.toLocaleString("en-US");
        };
        const formatMoney = (n) => {
            return `${formatNumber(n, {
                minimumFractionDigits: safeFractionDigits,
                maximumFractionDigits: safeFractionDigits,
            })} ${currency}`;
        };

        const formatPercent = (n) => {
            const x = Number(n ?? 0);
            return `${x.toFixed(2)}%`;
        };

        return {
            settings,
            isLoading,
            error,
            refetch,

            currency,
            fractionDigits: safeFractionDigits,

            formatNumber,
            formatMoney,
            formatPercent,
        };
    }, [settings, isLoading, error, refetch, fractionDigits]);

    return (
        <AppSettingsContext.Provider value={value}>
            {children}
        </AppSettingsContext.Provider>
    );
}

export function useAppSettings() {
    const ctx = useContext(AppSettingsContext);

    if (!ctx) {
        throw new Error("useAppSettings must be used inside AppSettingsProvider");
    }

    return ctx;
}