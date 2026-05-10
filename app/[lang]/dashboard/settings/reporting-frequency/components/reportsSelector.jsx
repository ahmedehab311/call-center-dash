import ReportGroup from "./reportGroup";

export default function ReportsSelector({
  reports,
  totalReports,
  selectedReports,
  onToggleReport,
  onSelectAll,
  onClear,
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#111a2a]/40 p-4">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-black uppercase tracking-wide">
            Reports
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            <span className="font-bold text-orange-500">
              {selectedReports}
            </span>{" "}
            of {totalReports} selected
          </p>
        </div>

        <div className="flex gap-6 text-sm text-slate-300">
          <button type="button" onClick={onSelectAll} className="hover:text-white">
            Select all
          </button>
          <button type="button" onClick={onClear} className="hover:text-white">
            Clear
          </button>
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-2">
        {reports.map((report) => (
          <ReportGroup
            key={report.id}
            report={report}
            onToggle={onToggleReport}
          />
        ))}
      </div>
    </div>
  );
}