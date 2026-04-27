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
  isFetching = false,
  headerActions = null,
  totalCount = 0,
}) {
  const visibleColsCount = columns.filter(
    (col) => visibleColumns[col.key]
  ).length;
  const hasPagination = totalCount > 10;
  return (
    <Card >
      {headerActions && currentItems.length > 0 && (
        <div
          className={`flex items-center justify-end ${hasPagination ? "pr-1 py-1" : ""
            }`}
        >
          {headerActions}
        </div>
      )}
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
          {isFetching ? (
            <TableRow>
              <TableCell colSpan={visibleColsCount} className="p-0">
                <div className="w-full py-10 flex items-center justify-center text-center">
                  Loading table data...
                </div>
              </TableCell>
            </TableRow>
          ) : (
            currentItems.map((row, rowIndex) => (
              <TableRow key={row.id || row.item_id || row.rank || rowIndex}>
                {columns.map(
                  (col) =>
                    visibleColumns[col.key] && (
                      <TableCell
                        key={col.key}
                        className={col.center ? "" : ""}
                      >
                        {col.render(row)}
                      </TableCell>
                    )
                )}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Card>
    // <Card>
    //   <div className="relative">
    //     {isFetching && (
    //       <div className="absolute inset-0 bg-white/60 dark:bg-black/40 z-10 flex items-center justify-center rounded">
    //         <span className="text-sm text-muted-foreground animate-pulse">
    //           Loading...
    //         </span>
    //       </div>
    //     )}

    //     <Table>
    //       <TableHeader className="bg-gray-200 dark:bg-gray-900">
    //         <TableRow>
    //           {columns.map(
    //             (col) =>
    //               visibleColumns[col.key] && (
    //                 <TableHead
    //                   key={col.key}
    //                   className={col.center ? "text-center" : ""}
    //                 >
    //                   {col.label}
    //                 </TableHead>
    //               )
    //           )}
    //         </TableRow>
    //       </TableHeader>

    //       <TableBody>
    //         {currentItems.map((row, rowIndex) => (
    //           <TableRow key={row.id || row.item_id || row.rank || rowIndex}>
    //             {columns.map(
    //               (col) =>
    //                 visibleColumns[col.key] && (
    //                   <TableCell key={col.key} className={col.center ? "" : ""}>
    //                     {col.render(row)}
    //                   </TableCell>
    //                 )
    //             )}
    //           </TableRow>
    //         ))}
    //       </TableBody>
    //     </Table>
    //   </div>
    // </Card>
  );
}
export default TableCard