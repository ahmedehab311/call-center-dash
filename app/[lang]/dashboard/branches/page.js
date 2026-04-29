'use client';
import React, { useState, useMemo } from "react";
import { useSections } from "../sections/apisSection";
import useVisibleColumns from "@/hooks/useVisibleColumns";
import { Eye, Trash2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useMutation } from "@tanstack/react-query";
import BaseTable from "../../components/BaseTable";

// const {
//     data: Branches,
//     isLoading,
//     error,
//     refetch,
// } = useSections(token && apiBaseUrl ? token : null, apiBaseUrl, "branches");

export default function Branches() {
    const [currentPage, setCurrentPage] = useState(0);
    const Branches = [
        {
            id: 1,
            name: {
                en: "Maadi Branch",
                ar: "فرع المعادي",
            },
            served_areas: ["Maadi", "Zahraa Maadi"],
            property_id: 101,
            restaurant: "Burger House",
            price_list: "Main Price List",
            preparation_time: 25, // minutes
            max_order_capacity: 50,
            status: true,
            created_at: "2025-01-10",
        },
        {
            id: 2,
            name: {
                en: "Nasr City Branch",
                ar: "فرع مدينة نصر",
            },
            served_areas: ["Nasr City", "Abbassia"],
            property_id: 102,
            restaurant: "Burger House",
            price_list: "VIP Price List",
            preparation_time: 30,
            max_order_capacity: 40,
            status: false,
            created_at: "2025-02-01",
        },
    ];

    const [branches, setBranches] = useState(Branches);
    const itemsPerPage = 10;
    const defaultColumns = useMemo(() => ({
        name: true,
        servedAreas: true,
        propertyId: true,
        restaurant: true,
        priceList: true,
        preparationTime: true,
        maxOrderCapacity: true,
        status: true,
        createdAt: true,
        action: true,
    }), []);
    const { visibleColumns, setVisibleColumns } = useVisibleColumns('branches-col', defaultColumns)



    const branchesColumns = () => [
        {
            key: "name",
            label: "Name",
            render: (branch) => branch.name.en,
        },
        {
            key: "servedAreas",
            label: "Served Areas",
            render: (branch) => (
                <div className="flex flex-wrap gap-1">
                    {branch.served_areas.map((area) => (
                        <span
                            key={area}
                            className="px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary"
                        >
                            {area}
                        </span>
                    ))}
                </div>
            ),
        },
        {
            key: "propertyId",
            label: "Property ID",
            center: true,
            render: (branch) => branch.property_id,
        },
        {
            key: "restaurant",
            label: "Restaurant",
            render: (branch) => branch.restaurant,
        },
        {
            key: "priceList",
            label: "Price List",
            render: (branch) => branch.price_list,
        },
        {
            key: "preparationTime",
            label: "Prep Time",
            render: (branch) => `${branch.preparation_time} min`,
        },
        {
            key: "maxOrderCapacity",
            label: "Max Capacity",
            center: true,
            render: (branch) => branch.max_order_capacity,
        },
        {
            key: "status",
            label: "Status",
            render: (branch) => (
                <Switch
                    checked={branch.status}
                    onCheckedChange={(checked) =>
                        handleChangeStatus(branch.id, checked)
                    }
                />
            ),
        },
        {
            key: "createdAt",
            label: "Created At",
            render: (branch) => branch.created_at,
        },
        {
            key: "action",
            label: "Actions",
            center: true,
            render: () => (
                <div className="flex justify-center gap-2">
                    <Eye className="h-5 w-5 cursor-pointer hover:text-primary" />
                    <Trash2 className="h-5 w-5 cursor-pointer hover:text-primary" />
                </div>
            ),
        },
    ];

    const currentItems = Branches?.slice(
        currentPage * itemsPerPage,
        (currentPage + 1) * itemsPerPage
    ) || [];

    return (
        <>
            <BaseTable
                currentItems={currentItems}
                columns={branchesColumns()}
                visibleColumns={visibleColumns}
                setVisibleColumns={setVisibleColumns}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                pageCount={Math.ceil(branches.length / itemsPerPage)}
                emptyMessage="No branches found"
                errorMessage="Something went wrong"
                label="Branch"
                api="Branches"
            />
        </>
    )
}
