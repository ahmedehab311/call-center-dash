'use client';
import React, { useEffect, useState } from "react";
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
} from "@/components/ui/table";
import {
    Tooltip,
    TooltipArrow,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Card } from "@/components/ui/card";
import { useSections } from "../sections/apisSection";
import useVisibleColumns from "@/hooks/useVisibleColumns";
import StatusHandler from "@/lib/StatusHandler";
import VisibleColumnsSelector from "../../components/VisibleColumnsSelector";
import { Eye, Trash, Trash2 } from "lucide-react";
import PaginationAllItems from "../../components/Pagination";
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


    const defaultColumns = {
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
    };

    const { visibleColumns, setVisibleColumns } = useVisibleColumns('branches-col', defaultColumns)

    // const { mutate: handlechangeStatus } = useMutation({
    //     mutationFn: async (id) => {
    //         setIsSettingDefaultLoading(true);
    //         const res = await changeItemStatus(apiBaseUrl, token, id, apis)
    //         if (res?.success && res?.message?.toLowerCase()?.includes("This Item is deleted")) {
    //             throw new Error(res.message);
    //         }

    //         if (res?.success && Array.isArray(res.data.messages) && res.data.messages.length > 0) {
    //             toast.success(res.message || `${apis} status changed successfully`);
    //             return res;
    //         } else {
    //             toast.error(res.message || `Error changing ${apis}`);
    //             throw new Error(res.message);
    //         }
    //     },
    //     onSuccess: () => {
    //         refetch();
    //     },

    //     onError: (error) => {
    //         toast.error(error.message);
    //         console.error("Error Restoring section:", error);
    //     },

    //     onSettled: () => {
    //         setIsSettingDefaultLoading(false);
    //     },
    // });



    const handlechangeStatus = (branchId, checked) => {
        setBranches((prev) =>
            prev.map((branch) =>
                branch.id === branchId
                    ? { ...branch, status: checked }
                    : branch
            )
        );
    };

    const branchesColumns = (handleChangeStatus) => [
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
                columns={branchesColumns(handlechangeStatus)}
                visibleColumns={visibleColumns}
                setVisibleColumns={setVisibleColumns}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                pageCount={Math.ceil(branches.length / itemsPerPage)}
                emptyMessage="No branches found"
                errorMessage="Something went wrong"
                label="Branch"
            />
        </>
    )
}
