import ReportGroup from "./ReportGroup";

export default function ReportsSelector({
  reports,
  totalReports,
  selectedReports,
  onToggleItem,
  onToggleGroup,
  onSelectAll,
  onClear,
}) {
  return (
    <div>
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wide">Reports</h2>
          <p className="mt-2 text-xs text-slate-300">
            <span className="font-bold text-orange-500">{selectedReports}</span>{" "}
            of {totalReports} selected
          </p>
        </div>

        <div className="flex gap-6 text-xs text-slate-300">
          <button type="button" onClick={onSelectAll} className="hover:text-white">
            Select all
          </button>
          <button type="button" onClick={onClear} className="hover:text-white">
            Clear
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {reports.map((group) => (
          <ReportGroup
            key={group.id}
            group={group}
            onToggleItem={onToggleItem}
            onToggleGroup={onToggleGroup}
          />
        ))}
      </div>
    </div>
  );
}