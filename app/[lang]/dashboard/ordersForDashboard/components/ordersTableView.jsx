"use client";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { flexRender } from "@tanstack/react-table";
import StatusHandler from "@/lib/StatusHandler";
import Link from "next/link";

export default function OrdersTableView({
    table,
    colSpan,
    onRowClick,
    isLoading = false,
    error = null,
    isLoadingSearchUser = false,
    errororders = null,
    emptyMessage = "No found orders",
    loadingMessage = "Loading orders",
    errorMessage = "Error loading orders",
}) {
    const rows = table.getPaginationRowModel().rows;
    const finalLoading = isLoading || isLoadingSearchUser;
    const finalError = errororders || error;

    return (
        <Table className="min-w-[800px] mt-2 rounded-xl border border-default-200 shadow-sm">
            <TableHeader className="bg-gray-200 dark:bg-gray-900 md:text-[13px] lg:text-[12px]">
                {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                            <TableHead key={header.id} className="text-sm">
                                {header.isPlaceholder
                                    ? null
                                    : flexRender(
                                        header.column.columnDef.header,
                                        header.getContext()
                                    )}
                            </TableHead>
                        ))}
                    </TableRow>
                ))}
            </TableHeader>

            <TableBody className={`${finalLoading || rows.length === 0 ? "py-4" : ""}`}>
                <StatusHandler
                    isLoading={finalLoading}
                    error={finalError}
                    isTable={true}
                    isEmpty={!finalError && rows.length === 0}
                    colSpan={colSpan}
                    errorMessage={errorMessage}
                    emptyMessage={emptyMessage}
                    loadingMessage={loadingMessage}
                    tableCellClassName="py-4"
                >
                    {rows.map((row) => (
                        <TableRow
                            key={row.id}
                            className="cursor-pointer"
                            data-state={row.getIsSelected() && "selected"}
                            onClick={() => onRowClick?.(row.original)}
                        >
                            {/*                             
                            {row.getVisibleCells().map((cell) => (
                                <TableCell key={cell.id}>
                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </TableCell>
                            ))} */}
                            <Link
                                href={`/en/dashboard/order/view/${row.original["Invoice Id"]}`}
                                className="contents"
                            >
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell key={cell.id}>
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </TableCell>
                                ))}
                            </Link>
                        </TableRow>
                    ))}
                </StatusHandler>
            </TableBody>
        </Table>
    );
}
