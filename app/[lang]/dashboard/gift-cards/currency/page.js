"use client";

import { useMemo, useState,useEffect } from "react";
import { Check, Edit2, Trash2, Plus } from "lucide-react";


import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
} from "@/components/ui/table";
import { Card as CardTable } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

// import PaginationAllItems from "@/app/components/Pagination";
import PaginationAllItems from "@/app/[lang]/components/Pagination";
// import VisibleColumnsSelector from "@/app/components/VisibleColumnsSelector";
import VisibleColumnsSelector from "@/app/[lang]/components/VisibleColumnsSelector";
import useVisibleColumns from "@/hooks/useVisibleColumns";

function CurrencyForGiftCards() {
    const [currentPage, setCurrentPage] = useState(0);
    const [searchTerm, setSearchTerm] = useState("");

    const [currencies, setCurrencies] = useState([
        {
            id: 1,
            currency: "Egyptian Pound",
            rate: 5,
            created_at: "2026-04-01 10:00:00",
            status: true,
        },
        {
            id: 2,
            currency: "US Dollar",
            rate: 10,
            created_at: "2026-04-01 11:30:00",
            status: false,
        },
        {
            id: 3,
            currency: "جنيه مصري",
            rate: 7,
            created_at: "2026-04-01 12:00:00",
            status: true,
        },
        {
            id: 4,
            currency: "دولار أمريكي",
            rate: 12,
            created_at: "2026-04-01 01:00:00",
            status: true,
        },
    ]);

    const [formData, setFormData] = useState({
        currency: "",
        rate: "",
    });

    const [editingId, setEditingId] = useState(null);
    const [editingRate, setEditingRate] = useState("");

    const itemsPerPage = 10;

    const defaultColumns = {
        currency: true,
        rate: true,
        created_at: true,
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

        return currencies.filter((item) =>
            normalizeText(item.currency).includes(keyword)
        );
    }, [currencies, searchTerm]);

    const pageCount = Math.ceil(filteredCurrencies.length / itemsPerPage);

    const currentItems =
        filteredCurrencies?.slice(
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

    const handleSubmitRate = (id) => {
        if (editingRate === "" || editingRate === null) return;

        setCurrencies((prev) =>
            prev.map((item) =>
                item.id === id
                    ? {
                          ...item,
                          rate: Number(editingRate),
                      }
                    : item
            )
        );

        setEditingId(null);
        setEditingRate("");
    };

    const handleCancelEditRate = () => {
        setEditingId(null);
        setEditingRate("");
    };

    const handleToggleStatus = (id, checked) => {
        setCurrencies((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, status: checked } : item
            )
        );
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

    <div>
        <VisibleColumnsSelector
            visibleColumns={visibleColumns}
            setVisibleColumns={setVisibleColumns}
            excluded={[]}
            isLoading={false}
        />
    </div>

</div>

            <CardTable className="p-2">
                <Table className="rounded-lg border border-default-200 shadow-sm">
                    <TableHeader className="bg-gray-200 dark:bg-gray-900">
                        <TableRow>
                            {visibleColumns.currency && <TableHead>Currency</TableHead>}
                            {visibleColumns.rate && <TableHead>Rate</TableHead>}
                            {visibleColumns.created_at && <TableHead>Created At</TableHead>}
                            {visibleColumns.status && (
                                <TableHead className="text-center">Status</TableHead>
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

                              {visibleColumns.rate && (
    <TableCell className="text-important w-[140px] min-w-[140px]">
        <div className="w-[120px]">
            {editingId === row.id ? (
                <div className="flex items-center gap-2 w-full">
                    <Input
                        type="number"
                        value={editingRate}
                        autoFocus
                        onChange={(e) => setEditingRate(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                handleSubmitRate(row.id);
                            }
                            if (e.key === "Escape") {
                                handleCancelEditRate();
                            }
                        }}
                        className="h-9 w-[72px]"
                    />

                    <button
                        type="button"
                        onClick={() => handleSubmitRate(row.id)}
                        className="shrink-0"
                    >
                        <Check className="h-4 w-4 cursor-pointer hover:text-green-600" />
                    </button>
                </div>
            ) : (
                <div className="flex items-center gap-2 w-full">
                    <span className="min-w-[20px]">{row.rate}</span>

                    <button
                        type="button"
                        onClick={() => handleStartEditRate(row)}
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

                                    {visibleColumns.created_at && (
                                        <TableCell className="text-important">
                                            {row.created_at}
                                        </TableCell>
                                    )}

                                    {visibleColumns.status && (
                                        <TableCell>
                                            <div className="">
                                                <Switch
                                                    checked={row.status}
                                                    onCheckedChange={(checked) =>
                                                        handleToggleStatus(row.id, checked)
                                                    }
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
                                            visibleColumns.rate,
                                            visibleColumns.created_at,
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
                    isLoading={false}
                />
            </CardTable>
        </>
    );
}

export default CurrencyForGiftCards;