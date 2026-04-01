"use client";

import { useMemo, useState } from "react";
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

function CurrencyPage() {
    const [currentPage, setCurrentPage] = useState(0);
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
    ]);

    const [formData, setFormData] = useState({
        currency: "",
        rate: "",
    });

    const [editingId, setEditingId] = useState(null);
    const [editingRate, setEditingRate] = useState("");

    const itemsPerPage = 10;

    const currentItems =
        currencies?.slice(
            currentPage * itemsPerPage,
            (currentPage + 1) * itemsPerPage
        ) || [];

    const defaultColumns = {
        currency: true,
        rate: true,
        created_at: true,
        status: true,
        action: true,
    };

    const { visibleColumns, setVisibleColumns } = useVisibleColumns(
        "gift-currency-col",
        defaultColumns
    );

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

    const handleAddCurrency = () => {
        if (!formData.currency.trim() || !formData.rate) return;

        const newCurrency = {
            id: Date.now(),
            currency: formData.currency.trim(),
            rate: Number(formData.rate),
            created_at: new Date().toLocaleString("sv-SE").replace("T", " "),
            status: true,
        };

        setCurrencies((prev) => [newCurrency, ...prev]);
        resetForm();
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

    const handleDelete = (id) => {
        setCurrencies((prev) => prev.filter((item) => item.id !== id));

        if (editingId === id) {
            handleCancelEditRate();
        }
    };

    const handleToggleStatus = (id, checked) => {
        setCurrencies((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, status: checked } : item
            )
        );
    };

    const columns = useMemo(
        () => [
            {
                key: "currency",
                label: "Currency",
                render: (row) => (
                    <span className="text-important font-medium">{row.currency}</span>
                ),
            },
            {
                key: "rate",
                label: "Rate",
                render: (row) =>
                    editingId === row.id ? (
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
                            className="h-9 w-24"
                        />
                    ) : (
                        <span className="text-important">{row.rate}</span>
                    ),
            },
            {
                key: "created_at",
                label: "Created At",
                render: (row) => (
                    <span className="text-important">{row.created_at}</span>
                ),
            },
            {
                key: "status",
                label: "Status",
                center: true,
                render: (row) => (
                    <div className="flex ">
                        <Switch
                            checked={row.status}
                            onCheckedChange={(checked) =>
                                handleToggleStatus(row.id, checked)
                            }
                        />
                    </div>
                ),
            },
            {
                key: "action",
                label: "Actions",
                center: true,
                render: (row) => (
                    <div className="flex justify-end gap-3">
                        {editingId === row.id ? (
                            <button onClick={() => handleSubmitRate(row.id)}>
                                <Check className="h-4 w-4 cursor-pointer hover:text-green-600" />
                            </button>
                        ) : (
                            <button onClick={() => handleStartEditRate(row)}>
                                <Edit2 className="h-4 w-4 cursor-pointer hover:text-primary" />
                            </button>
                        )}

                        <button onClick={() => handleDelete(row.id)}>
                            <Trash2 className="h-4 w-4 cursor-pointer hover:text-red-500" />
                        </button>
                    </div>
                ),
            },
        ],
        [editingId, editingRate]
    );

    return (
        <>
            <div className="flex justify-between mb-4 items-center">
                {/* <h2 className="text-xl font-semibold text-important">
                    Gift Cards Currency
                </h2> */}

                <div className="ml-auto flex items-end justify-end">
                    <VisibleColumnsSelector
                        visibleColumns={visibleColumns}
                        setVisibleColumns={setVisibleColumns}
                        excluded={[]}
                        isLoading={false}
                    />
                </div>
            </div>
            {/* 
      <CardTable className="p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Input
            placeholder="Currency"
            value={formData.currency}
            onChange={(e) => handleChange("currency", e.target.value)}
          />

          <Input
            type="number"
            placeholder="Rate"
            value={formData.rate}
            onChange={(e) => handleChange("rate", e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleAddCurrency();
              }
            }}
          />

          <Button
            className="capitalize flex items-center gap-2"
            onClick={handleAddCurrency}
          >
            <Plus className="h-4 w-4" />
            add currency
          </Button>
        </div>

        <p className="text-sm text-muted-foreground mt-3">
          Example: if Egyptian Pound = 5, then 1 pound equals 5 coins.
        </p>
      </CardTable> */}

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
                            {visibleColumns.action && (
                                <TableHead className="text-right">Actions</TableHead>
                            )}
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {currentItems?.map((row) => (
                            <TableRow key={row.id}>
                                {visibleColumns.currency && (
                                    <TableCell className="text-important">
                                        {row.currency}
                                    </TableCell>
                                )}

                                {visibleColumns.rate && (
                                    <TableCell className="text-important">
                                        {editingId === row.id ? (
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
                                                className="h-9 w-24"
                                            />
                                        ) : (
                                            row.rate
                                        )}
                                    </TableCell>
                                )}

                                {visibleColumns.created_at && (
                                    <TableCell className="text-important">
                                        {row.created_at}
                                    </TableCell>
                                )}

                                {visibleColumns.status && (
                                    <TableCell>
                                        <div className="flex ">
                                            <Switch
                                                checked={row.status}
                                                onCheckedChange={(checked) =>
                                                    handleToggleStatus(row.id, checked)
                                                }
                                            />
                                        </div>
                                    </TableCell>
                                )}

                                {visibleColumns.action && (
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-3">
                                            {editingId === row.id ? (
                                                <button onClick={() => handleSubmitRate(row.id)}>
                                                    <Check className="h-4 w-4 cursor-pointer hover:text-green-600" />
                                                </button>
                                            ) : (
                                                <button onClick={() => handleStartEditRate(row)}>
                                                    <Edit2 className="h-4 w-4 cursor-pointer hover:text-primary" />
                                                </button>
                                            )}

                                            <button onClick={() => handleDelete(row.id)}>
                                                <Trash2 className="h-4 w-4 cursor-pointer hover:text-red-500" />
                                            </button>
                                        </div>
                                    </TableCell>
                                )}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>

                <PaginationAllItems
                    currentItems={currentItems}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    pageCount={Math.ceil(currencies?.length / itemsPerPage)}
                    isLoading={false}
                />
            </CardTable>
        </>
    );
}

export default CurrencyPage;