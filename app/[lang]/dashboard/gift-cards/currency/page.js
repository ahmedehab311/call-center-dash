"use client";

import { useMemo, useState, useEffect } from "react";
import { Check, Edit2, Trash2, Plus, ChevronsUpDown } from "lucide-react";
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
} from "@/components/ui/table";
import { Card as CardTable } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import PaginationAllItems from "@/app/[lang]/components/Pagination";
import VisibleColumnsSelector from "@/app/[lang]/components/VisibleColumnsSelector";
import useVisibleColumns from "@/hooks/useVisibleColumns";
import { changeItemStatus, useSections } from "../../sections/apisSection";
import StatusHandler from "@/lib/StatusHandler";
import { useAuth } from "@/provider/TokenContext";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { updateGiftCardCurrencyRate } from "./api";

function CurrencyForGiftCards() {
    const { token } = useAuth();
    const { apiBaseUrl } = useSubdomin();
    const isOnline = useOnlineStatus();
    const [currentPage, setCurrentPage] = useState(0);
    const [searchTerm, setSearchTerm] = useState("");
    const [currencies, setCurrencies] = useState([]);
    const [sortStatus, setSortStatus] = useState(null);
    const [formData, setFormData] = useState({
        currency: "",
        rate: "",
    });

    const [editingId, setEditingId] = useState(null);
    const [editingRate, setEditingRate] = useState("");
    const [isSettingDefaultLoading, setIsSettingDefaultLoading] = useState(false);
    const [changingStatusId, setChangingStatusId] = useState(null);
    const itemsPerPage = 25;

    const {
        data: giftCardCurrency,
        isLoading: lodaingFetchGiftCardCurrency,
        isFetching: isFetchingGiftCardCurrency,
        error: errorFetchGiftCardCurrency,
        refetch: refGiftCardCurrency,
    } = useSections(token, apiBaseUrl, "gift-card-currency");
    // console.log("giftCardCurrency", giftCardCurrency);

    useEffect(() => {
        const normalizedData = Array.isArray(giftCardCurrency)
            ? giftCardCurrency.map((item, index) => ({
                id: item?.id ?? `${item?.currency || "currency"}-${index}`,
                currency: item?.currency || "",
                currency_name: item?.currency_name || "",
                rate: item?.rate ?? "",
                status: Boolean(item?.status),
            }))
            : [];

        setCurrencies(normalizedData);
        setSortStatus(null);
    }, [giftCardCurrency]);

    const defaultColumns = {
        currency: true,
        currency_name: true,
        rate: true,

        status: true,
    };

    const { visibleColumns, setVisibleColumns } = useVisibleColumns(
        "gift-currency-col",
        defaultColumns
    );

    const normalizeText = (text) => {
        return String(text || "")
            .toLowerCase()
            .trim()
            .normalize("NFKD");
    };

    const filteredCurrencies = useMemo(() => {
        const keyword = normalizeText(searchTerm);

        if (!keyword) return currencies;

        return currencies.filter(
            (item) =>
                normalizeText(item.currency).includes(keyword) ||
                normalizeText(item.currency_name).includes(keyword)
        );
    }, [currencies, searchTerm]);
    const sortedCurrencies = useMemo(() => {
        if (sortStatus === "active-first") {
            return [...filteredCurrencies].sort((a, b) => {
                return Number(b.status) - Number(a.status);
            });
        }

        return filteredCurrencies;
    }, [filteredCurrencies, sortStatus]);
    const pageCount = Math.ceil(sortedCurrencies.length / itemsPerPage);



    const currentItems =
        sortedCurrencies?.slice(
            currentPage * itemsPerPage,
            (currentPage + 1) * itemsPerPage
        ) || [];

    useEffect(() => {
        setCurrentPage(0);
    }, [searchTerm]);

    const resetForm = () => {
        setFormData({
            currency: "",
            rate: "",
        });
    };

    const handleChange = (key, value) => {
        setFormData((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const handleStartEditRate = (row) => {
        setEditingId(row.id);
        setEditingRate(String(row.rate));
    };

    const { mutate: handlechangeStatus } = useMutation({
        mutationFn: async (id) => {
            setIsSettingDefaultLoading(true);
            const res = await changeItemStatus(apiBaseUrl, token, id, "gift-card-currency");

            if (res?.success && res?.message?.toLowerCase()?.includes("this item is changed")) {
                throw new Error(res.message);
            }

            if (res?.success && Array.isArray(res.data.messages) && res.data.messages.length > 0) {
                toast.success(res.message || `currency status changed successfully`);
                return res;
            } else {
                toast.error(res.message || `Error changing currency status`);
                throw new Error(res.message);
            }
        },
        onSuccess: () => {
            refGiftCardCurrency();
        },

        onError: (error) => {
            toast.error(error.message);
            console.error("Error Restoring section:", error);
        },

        onSettled: () => {
            setIsSettingDefaultLoading(false);
        },
    });
    const { mutate: handleUpdateRate } = useMutation({
        mutationFn: async ({ id, rate }) => {
            setIsSettingDefaultLoading(true);

            const res = await updateGiftCardCurrencyRate(apiBaseUrl, token, id, rate);

            if (res?.success) {
                toast.success(res.message || "Currency rate updated successfully");
                return res;
            } else {
                throw new Error(res?.message || "Error updating currency rate");
            }
        },

        onSuccess: () => {
            refGiftCardCurrency();
            setEditingId(null);
            setEditingRate("");
        },

        onError: (error) => {
            toast.error(error.message);
            console.error("Error updating currency rate:", error);
        },

        onSettled: () => {
            setIsSettingDefaultLoading(false);
        },
    });
    const handleSubmitRate = (id) => {
        if (editingRate === "" || editingRate === null) return;

        handleUpdateRate({
            id,
            rate: Number(editingRate),
        });
    };
    const handleToggleStatus = (id) => {
        handlechangeStatus(id);
    };
    const handleCancelEditRate = () => {
        setEditingId(null);
        setEditingRate("");
    };
    return (
        <>
            <div className="flex justify-between mb-2 items-center gap-3 flex-wrap">
                <div className="w-[250px]">
                    <Input
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search currency"
                        className="h-10"
                    />
                </div>

                {/* <div>
                    <VisibleColumnsSelector
                        visibleColumns={visibleColumns}
                        setVisibleColumns={setVisibleColumns}
                        excluded={[]}
                        isLoading={false}
                    />
                </div> */}
            </div>

            <CardTable className="p-2">
                <StatusHandler
                    refetch={refGiftCardCurrency}
                    // isOnline={isOnline}
                    isLoading={lodaingFetchGiftCardCurrency}
                    error={errorFetchGiftCardCurrency}
                    isEmpty={filteredCurrencies?.length === 0}
                    emptyMessage={`No gift card currencies found`}
                    loadingMessage={`Loading gift card currencies`}
                    errorMessage={`Error loading gift card currencies`}
                >
                    <Table className="rounded-lg border border-default-200 shadow-sm">
                        <TableHeader className="bg-gray-200 dark:bg-gray-900">
                            <TableRow>
                                {visibleColumns.currency && (
                                    <TableHead>Currency</TableHead>
                                )}

                                {visibleColumns.currency_name && (
                                    <TableHead>Currency Name</TableHead>
                                )}

                                {visibleColumns.rate && <TableHead>Rate</TableHead>}



                                {visibleColumns.status && (
                                    <TableHead className="flex items-center gap-1 justify-end">
                                        <span>Status</span>    <button
                                            onClick={() =>
                                                setSortStatus((prev) =>
                                                    prev === "active-first" ? null : "active-first"
                                                )
                                            }
                                        >
                                            <ChevronsUpDown className="w-4 h-4 cursor-pointer" />
                                        </button>
                                    </TableHead>
                                )}
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {currentItems?.length ? (
                                currentItems.map((row) => (
                                    <TableRow key={row.id}>
                                        {visibleColumns.currency && (
                                            <TableCell className="text-important font-medium">
                                                {row.currency}
                                            </TableCell>
                                        )}

                                        {visibleColumns.currency_name && (
                                            <TableCell className="text-important font-medium">
                                                {row.currency_name}
                                            </TableCell>
                                        )}

                                        {visibleColumns.rate && (
                                            <TableCell className="text-important w-[140px] min-w-[140px]">
                                                <div className="w-[120px]">
                                                    {editingId === row.id ? (
                                                        <div className="flex items-center gap-2 w-full">
                                                            <Input
                                                                type="number"
                                                                value={editingRate}
                                                                autoFocus
                                                                onChange={(e) =>
                                                                    setEditingRate(
                                                                        e.target.value
                                                                    )
                                                                }
                                                                onKeyDown={(e) => {
                                                                    if (
                                                                        e.key === "Enter"
                                                                    ) {
                                                                        handleSubmitRate(
                                                                            row.id
                                                                        );
                                                                    }
                                                                    if (
                                                                        e.key === "Escape"
                                                                    ) {
                                                                        handleCancelEditRate();
                                                                    }
                                                                }}
                                                                className="h-9 w-[72px]"
                                                            />

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleSubmitRate(
                                                                        row.id
                                                                    )
                                                                }
                                                                className="shrink-0"
                                                            >
                                                                <Check className="h-4 w-4 cursor-pointer hover:text-green-600" />
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center gap-2 w-full">
                                                            <span className="min-w-[20px]">
                                                                {row.rate}
                                                            </span>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleStartEditRate(
                                                                        row
                                                                    )
                                                                }
                                                                title={`Edit rate for ${row.currency}`}
                                                                className="shrink-0"
                                                            >
                                                                <Edit2 className="h-4 w-4 cursor-pointer hover:text-primary" />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </TableCell>
                                        )}

                                        {visibleColumns.status && (
                                            <TableCell>
                                                <div className="">
                                                    <Switch
                                                        checked={row.status}
                                                        disabled={isSettingDefaultLoading}
                                                        onCheckedChange={() => handleToggleStatus(row.id)}
                                                    />
                                                </div>
                                            </TableCell>
                                        )}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={
                                            [
                                                visibleColumns.currency,
                                                visibleColumns.currency_name,
                                                visibleColumns.rate,
                                                visibleColumns.status,
                                            ].filter(Boolean).length
                                        }
                                        className="text-center py-6 text-muted-foreground"
                                    >
                                        No currencies found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    <PaginationAllItems
                        currentItems={currentItems}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        pageCount={pageCount}
                        isLoading={
                            lodaingFetchGiftCardCurrency || isFetchingGiftCardCurrency
                        }
                    />
                </StatusHandler>
            </CardTable>
        </>
    );
}

export default CurrencyForGiftCards;