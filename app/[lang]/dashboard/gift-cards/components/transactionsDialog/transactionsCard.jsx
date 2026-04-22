"use client"
import PaginationAllItems from "@/app/[lang]/components/Pagination";
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
} from "@/components/ui/table";
import { useState } from "react";

function TransactionsCard({ Card, lodaingFetchCard }) {

    const itemsPerPage = 10;
    const [currentPage, setCurrentPage] = useState(0);

    const currentItems = Card?.transactions?.slice(
        currentPage * itemsPerPage,
        (currentPage + 1) * itemsPerPage
    ) || [];

    return (
        <>
            <Table className="rounded-lg border border-default-200 shadow-sm">
                <TableHeader className="bg-gray-200 dark:bg-gray-900">
                    <TableRow>
                        <TableHead>Ref</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Currency</TableHead>
                        <TableHead>coins</TableHead>
                        <TableHead>Agent</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Check</TableHead>
                        <TableHead>Created At</TableHead>
                        {/* <TableHead>Updated At</TableHead> */}
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {currentItems.map((txn, index) => (
                        <TableRow key={index}>
                            <TableCell>{txn.ref}</TableCell>

                            <TableCell>{txn.amount}</TableCell>
                            <TableCell>{txn.currency}</TableCell>
                            <TableCell>{txn.coins}</TableCell>
                            <TableCell>
                                {txn.agent?.length > 13 ? `${txn.agent.slice(0, 13)}...` : txn.agent}
                            </TableCell>
                            <TableCell>{txn.type}</TableCell>
                            <TableCell>{txn.check}</TableCell>
                            <TableCell>{txn.created_at}</TableCell>
                            {/* <TableCell>{txn.updated_at}</TableCell> */}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

            <div className="space-y-1.5 mt-3 mb-1">

                <PaginationAllItems
                    currentItems={currentItems}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    pageCount={Math.ceil(Card?.transactions.length / itemsPerPage)}
                    isLoading={lodaingFetchCard}
                />
            </div>
        </>
    )
}

export default TransactionsCard