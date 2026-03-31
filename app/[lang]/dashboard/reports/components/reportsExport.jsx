"use client";

import { useMemo, useState } from "react";
import * as XLSX from "xlsx";

export default function ReportsExport({
  rows = [],
  fileName = "report",
  headers = [],
  mapRow,
}) {
  const [format, setFormat] = useState("xlsx");
  const formats = [
    { value: "xlsx", label: "Excel (.xlsx)" },
    { value: "xls", label: "Excel (.xls)" },
    { value: "csv", label: "CSV (.csv)" },
    { value: "txt", label: "TXT (.txt)" },
  ];
  const exportData = useMemo(() => {
    if (!rows?.length) return [];
    return rows.map((r) => mapRow(r));
  }, [rows, mapRow]);

  const downloadBlob = (blob, name) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExport = () => {
    if (!exportData.length) return;

    if (format === "csv") {
      // CSV
      const ws = XLSX.utils.json_to_sheet(exportData, { header: headers });
      const csv = XLSX.utils.sheet_to_csv(ws);
      downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8;" }), `${fileName}.csv`);
      return;
    }

    if (format === "txt") {
      // Find max length for each column for better alignment in plain text
      const colWidths = headers.map((h) => {
        const lengths = [h.length, ...exportData.map((obj) => String(obj[h] ?? "").length)];
        return Math.max(...lengths) + 2; // +2 for spacing
      });

      const headerLine = headers.map((h, i) => h.padEnd(colWidths[i])).join("");
      const lines = exportData.map((obj) =>
        headers.map((h, i) => String(obj[h] ?? "").padEnd(colWidths[i])).join("")
      );
      const txt = [headerLine, ...lines].join("\n");
      downloadBlob(new Blob([txt], { type: "text/plain;charset=utf-8;" }), `${fileName}.txt`);
      return;
    }

    // XLSX / XLS
    const ws = XLSX.utils.json_to_sheet(exportData, { header: headers });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");

    const bookType = format === "xls" ? "biff8" : "xlsx";
    const out = XLSX.write(wb, { bookType, type: "array" });

    const mime =
      format === "xls"
        ? "application/vnd.ms-excel"
        : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

    downloadBlob(new Blob([out], { type: mime }), `${fileName}.${format}`);
  };

  return (
    <div className="flex items-center gap-3">
      <div className="flex border rounded-lg overflow-hidden">
        {formats.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFormat(f.value)}
            className={`px-4 py-2 text-sm transition 
              ${format === f.value
                ? "bg-black text-white"
                : "bg-white text-gray-700 hover:bg-gray-100"
              }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={!rows?.length}
        onClick={() => handleExport(format)}
        className="rounded px-4 py-2 bg-black text-white disabled:opacity-50"
      >
        Export
      </button>
    </div>
  );
}