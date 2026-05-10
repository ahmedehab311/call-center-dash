import {
  CalendarDays,
  ChevronDown,
  Clock3,
  Mail,
  RefreshCcw,
  Send,
} from "lucide-react";
import RecipientInput from "./recipientInput";

export default function SummaryCard({
  selectedReports,
  totalReports,
  frequency,
  frequencyKey,
  recipients,
  setRecipients,
  schedule,
  canSchedule,
  onReset,
  onSchedule,
}) {
  return (
    <aside className="rounded-xl border border-slate-700 bg-[#151f31] p-5 lg:sticky lg:top-4 lg:h-fit">
      <h2 className="text-2xl font-black">Summary</h2>
      <p className="mt-2 text-sm text-slate-400">Review before scheduling</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-slate-800 bg-[#1b2638] p-4">
          <p className="text-xs font-bold uppercase text-slate-400">Reports</p>
          <p className="mt-2 text-3xl font-black text-orange-500">
            {selectedReports}
          </p>
          <p className="text-xs text-slate-400">of {totalReports}</p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#1b2638] p-4">
          <p className="text-xs font-bold uppercase text-slate-400">
            Frequency
          </p>
          <p className="mt-3 text-lg font-black text-white">{frequency}</p>
        </div>
      </div>

      {/* <div className="mt-6">
        <p className="mb-3 flex items-center gap-2 text-sm font-black text-orange-500">
          <CalendarDays className="h-4 w-4" />
          Schedule
        </p>

        <div className="space-y-3">
          {frequencyKey === "weekly" && (
            <div className="relative">
              <select
                value={schedule.day}
                onChange={(e) => onScheduleChange("day", e.target.value)}
                className="w-full appearance-none rounded-lg border border-slate-700 bg-[#111a2a] px-4 py-3 pr-10 text-sm text-white outline-none"
              >
                <option>Sunday</option>
                <option>Monday</option>
                <option>Tuesday</option>
                <option>Wednesday</option>
                <option>Thursday</option>
                <option>Friday</option>
                <option>Saturday</option>
              </select>

              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          )}

          {(frequencyKey === "monthly" ||
            frequencyKey === "quarterly" ||
            frequencyKey === "semi_annually" ||
            frequencyKey === "annually") && (
              <input
                type="number"
                min="1"
                max="31"
                value={schedule.day}
                onChange={(e) => onScheduleChange("day", e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#111a2a] px-4 py-3 text-sm text-white outline-none"
                placeholder="Day of month"
              />
            )}

          <div className="relative">
            <Clock3 className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="time"
              value={schedule.time}
              onChange={(e) => onScheduleChange("time", e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#111a2a] px-11 py-3 text-sm text-white outline-none"
            />
          </div>
        </div>
      </div> */}

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm font-black text-orange-500">
            <Mail className="h-4 w-4" />
            Recipients ({recipients.length}/10)
          </p>
        </div>

        <RecipientInput recipients={recipients} setRecipients={setRecipients} key={frequencyKey} />
      </div>

      {/* <div className="mt-5">
        <p className="mb-2 text-sm font-black text-orange-500">Payload</p>

        <pre className="max-h-52 overflow-auto rounded-lg border border-slate-800 bg-[#0f1726] p-4 text-xs text-sky-100">
          {JSON.stringify(
            {
              emails: recipients,
              reports: selectedReportIds,
            },
            null,
            2
          )}
        </pre>
      </div> */}

      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onReset}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-3 text-sm font-bold hover:bg-slate-800"
        >
          <RefreshCcw className="h-4 w-4" />
          Reset
        </button>

        <button
          type="button"
          onClick={onSchedule}
          disabled={!canSchedule}
          className={[
            "flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-bold transition",
            canSchedule
              ? "bg-orange-500 text-black hover:bg-orange-400"
              : "cursor-not-allowed bg-slate-700 text-slate-400 opacity-60",
          ].join(" ")}
        >
          <Send className="h-4 w-4" />
          Schedule
        </button>
      </div>
    </aside>
  );
}