import {
  CalendarDays,
  ChevronDown,
  Clock3,
  Mail,
  RefreshCcw,
  Send,
} from "lucide-react";
import RecipientInput from "./recipientInput";
import { FaSpinner } from "react-icons/fa";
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
  references = [], isScheduling
}) {

  return (
    <aside className="rounded-xl border  p-5 lg:sticky lg:top-4 lg:h-fit">
      <h2 className="text-2xl font-black">Summary</h2>
      <p className="mt-2 text-sm ">Review before scheduling</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-border bg-background p-4">
          <p className="text-xs font-bold uppercase ">Reports</p>
          <p className="mt-2 text-3xl font-black text-orange-500">
            {selectedReports}
          </p>
          <p className="text-xs ">of {totalReports}</p>
        </div>

        <div className="rounded-lg border border-border bg-background p-4">
          <p className="text-xs font-bold uppercase ">
            Frequency
          </p>
          <p className="mt-3 text-lg font-black">{frequency}</p>
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm font-black text-orange-500">
            <Mail className="h-4 w-4" />
            Recipients ({recipients.length}/10)
          </p>
        </div>

        <RecipientInput recipients={recipients} setRecipients={setRecipients} key={frequencyKey} references={references} />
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
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-3 text-sm font-bold dark:hover:bg-slate-800 hover:bg-slate-800/10"
        >
          <RefreshCcw className="h-4 w-4" />
          Reset
        </button>
        <button
          type="button"
          onClick={onSchedule}
          disabled={!canSchedule || isScheduling}
          className={[
            "flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-bold transition",
            canSchedule
              ? "bg-orange-500 text-black hover:bg-orange-400"
              : "cursor-not-allowed bg-slate-700 text-slate-400 opacity-60",
          ].join(" ")}
        >
          {isScheduling ? (
            <>
              <FaSpinner className="h-4 w-4 animate-spin" />
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Schedule
            </>
          )}
        </button>
      </div>
    </aside>
  );
}