"use client";
import { Trash2, PowerOff, X } from "lucide-react";

export default function BulkActionsBar({
  selectedCount,
  onDelete,
  onSuspend,
  onClear,
  trans,
}) {
  return (
    <div className="flex items-center justify-between p-3.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg mt-4 animate-in fade-in slide-in-from-top-2 duration-200">
      <span className="text-sm font-semibold text-amber八百 dark:text-amber-200">
        {selectedCount} {selectedCount === 1 ? (trans?.selected_single || "selected") : (trans?.selected || "selected")}
      </span>
      
      <div className="flex items-center gap-2">
        <button
          onClick={onSuspend}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-amber-700 dark:text-amber-300 bg-white dark:bg-gray-900 border border-amber-300 dark:border-amber-700 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/30 transition-colors"
        >
          <PowerOff size={14} />
          {trans?.suspend || "Suspend"}
        </button>
        
        <button
          onClick={onDelete}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-red-700 dark:text-red-300 bg-white dark:bg-gray-900 border border-red-300 dark:border-red-700 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
        >
          <Trash2 size={14} />
          {trans?.delete || "Delete"}
        </button>
        
        <button
          onClick={onClear}
          className="p-1.5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          title={trans?.clear || "Clear selection"}
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}