"use client";

import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableHeader,
} from "@/components/ui/table";

export default function ReceiptCartTable({ cartItems = [], compact = false }) {
  const textSize = compact ? "text-[12px]" : "";
  const cellPad = compact ? "py-1" : "";

  const getQty = (it) => Number(it?.quantity ?? 1) || 1;
  const getName = (it) => it?.selectedInfo || it?.name || "—";
  const getNotes = (it) => it?.note || "—";

  const getUnitPrice = (it) => {
    // أفضل: سعر الوحدة = price لو موجود
    const p = Number(it?.price);
    if (!Number.isNaN(p) && p !== 0) return p;

    // fallback: لو price=0 وموجود sub_total نحسب unit
    const st = Number(it?.sub_total ?? it?.total ?? 0) || 0;
    const q = getQty(it);
    return q ? st / q : 0;
  };

  const getLineTotal = (it) => Number(it?.total ?? it?.sub_total ?? 0) || 0;

  // selectedCondiments عندك object: { 1: [{name, price, quantity}, ...], 2: [...] }
  const getCondiments = (it) => {
    const sc = it?.selectedCondiments;
    if (!sc || typeof sc !== "object") return [];
    return Object.values(sc).flat().filter(Boolean);
  };

  return (
    <div className="rounded-md border">
      <Table wrapperClass="overflow-visible">
        <TableHeader className="bg-gray-100 dark:bg-gray-900">
          <TableRow className="bg-gray-100 dark:bg-gray-900">
            <TableHead className={["w-[38%]", textSize, cellPad].join(" ")}>Item</TableHead>
            <TableHead className={["w-[34%]", textSize, cellPad].join(" ")}>Notes</TableHead>
            <TableHead className={["w-[14%]", textSize, cellPad].join(" ")}>Price</TableHead>
            <TableHead className={["w-[14%] text-right", textSize, cellPad].join(" ")}>Total</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {cartItems.map((item, index) => {
            const qty = getQty(item);
            const name = getName(item);
            const notes = getNotes(item);
            const unitPrice = getUnitPrice(item);
            const lineTotal = getLineTotal(item);
            const condiments = getCondiments(item);

            return (
              <React.Fragment key={item?.cartId || item?.id || index}>
                <TableRow className={textSize}>
                  <TableCell className={["font-medium", cellPad].join(" ")}>
                    {qty} × {name}
                  </TableCell>
                  <TableCell className={[cellPad, textSize].join(" ")}>
                    {notes}
                  </TableCell>
                  <TableCell className={[cellPad, textSize].join(" ")}>
                    {unitPrice.toFixed(2)}
                  </TableCell>
                  <TableCell className={[cellPad, textSize, "text-right"].join(" ")}>
                    {lineTotal.toFixed(2)}
                  </TableCell>
                </TableRow>

                {/* Condiments */}
                {condiments.map((c, i) => {
                  const cQty = Number(c?.quantity ?? 1) || 1;
                  const cName = c?.name || "—";
                  const cPrice = Number(c?.price ?? 0) || 0;
                  const cTotal = (cQty * cPrice).toFixed(2);

                  return (
                    <TableRow
                      key={`cond-${index}-${i}`}
                      className={["bg-gray-50 dark:bg-gray-800", compact ? "text-[11px]" : "text-sm"].join(" ")}
                    >
                      <TableCell className={compact ? "pl-4 py-1" : "pl-6"}>
                        {cQty} × {cName}
                      </TableCell>
                      <TableCell />
                      <TableCell className={compact ? "py-1" : ""}>
                        {cPrice.toFixed(2)}
                      </TableCell>
                      <TableCell className={compact ? "py-1 text-right" : "text-right"}>
                        {cTotal}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </React.Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
