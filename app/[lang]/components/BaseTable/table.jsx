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