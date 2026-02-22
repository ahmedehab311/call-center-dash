import React from 'react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
function TableCard({
    columns = [],
    visibleColumns = {},
    currentItems,
}) {
    // const { mutate: handlechangeStatus } = useMutation({
    //     mutationFn: async (id) => {
    //         setIsSettingDefaultLoading(true);
    //         const res = await changeItemStatus(apiBaseUrl, token, id, api)
    //         if (res?.success && res?.message?.toLowerCase()?.includes("This Item is deleted")) {
    //             throw new Error(res.message);
    //         }

    //         if (res?.success && Array.isArray(res.data.messages) && res.data.messages.length > 0) {
    //             toast.success(res.message || `${api} status changed successfully`);
    //             return res;
    //         } else {
    //             toast.error(res.message || `Error changing ${api}`);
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

    return (
        <Card className="p-2">
            <Table>
                <TableHeader className="bg-gray-200 dark:bg-gray-900">
                    <TableRow>
                        {columns.map(
                            (col) =>
                                visibleColumns[col.key] && (
                                    <TableHead
                                        key={col.key}
                                        className={col.center ? "text-center" : ""}
                                    >
                                        {col.label}
                                    </TableHead>
                                )
                        )}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {currentItems.map((row) => (
                        <TableRow key={row.id || row.item_id}>
                            {columns.map(
                                (col) =>
                                    visibleColumns[col.key] && (
                                        <TableCell key={col.key}>
                                            {col.render(row)}
                                        </TableCell>
                                    )
                            )}
                        </TableRow>
                    ))}
                </TableBody>

            </Table>
        </Card>
    )
}

export default TableCard