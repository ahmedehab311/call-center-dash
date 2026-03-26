import React from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TableHeader,
} from "@/components/ui/table";
// import { TableHeadOrder } from "./TableHeadOrder"
export default function TableBasic({ OrderDetailsItem, loadingOrders }) {

    return (
        <div className="relative max-h-[400px] overflow-auto rounded-md border-b">
            <Table wrapperClass="overflow-visible">
                <TableHeader className="bg-gray-100 dark:bg-gray-900">

                    <TableRow className="bg-gray-100 dark:bg-gray-900 sticky top-0 z-20">
                        <TableHead className="w-1/4">Item</TableHead>
                        <TableHead className="w-1/3 text-center">Notes</TableHead>
                        <TableHead className="w-1/6 tt">Price</TableHead>
                        <TableHead className="w-1/6 text-right">Total</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {OrderDetailsItem.map((item, index) => (
                        <React.Fragment key={item.id || index}>
                            <TableRow>
                                <TableCell className={`${item?.count === 0 ? 'text-red-600' : 'text-important'} font-medium `}>
                                    {item?.count} ×{" "}
                                    {item?.info?.size_en || item?.name?.item_name}
                                </TableCell>
                 <TableCell className="text-center">{item?.special || "—"}</TableCell>
                                {/* <TableCell>
                                    {parseFloat(item?.info?.price?.price|| 0).toFixed(2)}
                                </TableCell> */}
                                <TableCell>
                                    {parseFloat(item?.sub_total || 0).toFixed(2)}
                                </TableCell>
                                <TableCell تclassName="text-right  ">
                                    {parseFloat(item?.total_price || 0).toFixed(2)}
                                </TableCell>
                            </TableRow>

                            {item.size_condiments?.map((condiment, i) => {
                                const count = condiment.count || 0;
                                const price = parseFloat(condiment.price || 0);
                                const total = (count * price).toFixed(2);

                                return (
                                    <TableRow
                                        key={`condiment-${index}-${i}`}
                                        className="bg-gray-50 dark:bg-gray-800"
                                    >
                                        <TableCell className="pl-6 text-sm ">
                                            {count} × {condiment.condiment_info?.name_en}
                                        </TableCell>

                                        <TableCell />
                                        <TableCell className="text-sm  ">
                                            {price.toFixed(2)}
                                        </TableCell>
                                        <TableCell className="text-sm ">
                                            {total}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </React.Fragment>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}
