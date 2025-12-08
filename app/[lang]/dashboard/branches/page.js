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
    const currentItems = Branches?.slice(
        currentPage * itemsPerPage,
        (currentPage + 1) * itemsPerPage
    ) || [];
    return (
        <>
            <div className="flex  gap-4 justify-end items-center my-2">
                <VisibleColumnsSelector
                    visibleColumns={visibleColumns}
                    setVisibleColumns={setVisibleColumns}
                    excluded={["id"]}
                // isLoading={isLoadingComplaintsData}
                />
            </div>
            <Card className="p-2">
                <StatusHandler
                    refetch
                    // isOnline={isOnline}
                    isLoading={false}
                    error={false}
                    isEmpty={Branches?.length === 0 || currentItems?.length === 0}
                    emptyMessage="No branches found"
                    loadingMessage="Loading branches"
                    errorMessage="Error loading branches"
                >
                    <Table className="rounded-lg border border-default-200 shadow-sm">
                        <TableHeader className="bg-gray-200 dark:bg-gray-900">
                            <TableRow>
                                {visibleColumns.name && <TableHead>Name</TableHead>}
                                {visibleColumns.servedAreas && <TableHead>Served Areas</TableHead>}
                                {visibleColumns.propertyId && <TableHead>Property ID</TableHead>}
                                {visibleColumns.restaurant && <TableHead>Restaurant</TableHead>}
                                {visibleColumns.priceList && <TableHead>Price List</TableHead>}
                                {visibleColumns.preparationTime && <TableHead>Prep Time</TableHead>}
                                {visibleColumns.maxOrderCapacity && <TableHead>Max Capacity</TableHead>}
                                {visibleColumns.status && <TableHead>Status</TableHead>}
                                {visibleColumns.createdAt && <TableHead>Created At</TableHead>}
                                {visibleColumns.action && <TableHead className="text-right">Action</TableHead>}
                            </TableRow>
                        </TableHeader>



                        <TableBody>
                            {currentItems.map((branch) => (
                                <TableRow key={branch.id}>
                                    {visibleColumns.name && <TableCell>{branch.name.en}</TableCell>}
                                    {visibleColumns.servedAreas && (
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {branch.served_areas.map(area => (
                                                    <span key={area} className="px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary">
                                                        {area}
                                                    </span>
                                                ))}
                                            </div>
                                        </TableCell>
                                    )}
                                    {visibleColumns.propertyId && <TableCell className='text-center'>{branch.property_id}</TableCell>}
                                    {visibleColumns.restaurant && <TableCell>{branch.restaurant}</TableCell>}
                                    {visibleColumns.priceList && <TableCell>{branch.price_list}</TableCell>}
                                    {visibleColumns.preparationTime && <TableCell>{branch.preparation_time} min</TableCell>}
                                    {visibleColumns.maxOrderCapacity && <TableCell className='text-center'>{branch.max_order_capacity}</TableCell>}
                                    {visibleColumns.status && (
                                        <TableCell>
                                            <Switch
                                                checked={branch.status}
                                                onCheckedChange={(checked) => handlechangeStatus(branch.id, checked)}
                                            />
                                        </TableCell>
                                    )}
                                    {visibleColumns.createdAt && <TableCell>{branch.created_at}</TableCell>}
                                    {visibleColumns.action && (
                                        <TableCell className="flex items-center justify-center gap-2">
                                            <Eye className="h-5 w-5 cursor-pointer hover:text-primary" />
                                            <Trash2 className="h-5 w-5 cursor-pointer hover:text-primary" />
                                        </TableCell>
                                    )}
                                </TableRow>

                            ))}
                        </TableBody>


                    </Table>

                </StatusHandler>
                <PaginationAllItems
                    currentItems={currentItems}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    pageCount={Math.ceil(Branches?.length / itemsPerPage)}
                // isLoading={isLoadingComplaintsData}
                />
            </Card>
        </>
    )
}
