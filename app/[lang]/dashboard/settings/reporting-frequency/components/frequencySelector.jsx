// import { CalendarDays, Clock3 } from "lucide-react";

// export default function FrequencySelector({ options = [], value, onChange }) {
//   return (
//     <div className="mt-4 grid overflow-hidden rounded-xl border border-slate-700 bg-[#1b2638] p-1 grid-cols-1 sm:grid-cols-2 lg:grid-cols-6">
//       {options.map((option) => {
//         const active = value === option.id;

//         return (
//           <button
//             key={option.id}
//             type="button"
//             onClick={() => onChange(option.id)}
//             className={[
//               "flex items-start gap-3 rounded-lg px-5 py-4 text-left transition",
//               active
//                 ? "bg-orange-500 text-black shadow-[0_0_25px_rgba(249,115,22,0.25)]"
//                 : "text-slate-300 hover:bg-slate-800",
//             ].join(" ")}
//           >
//             {option.id === "daily" ? (
//               <Clock3 className="mt-0.5 h-4 w-4 shrink-0" />
//             ) : (
//               <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" />
//             )}

//             <span>
//               <span className="block text-sm font-bold">{option.title}</span>
//               <span
//                 className={[
//                   "mt-2 block text-xs",
//                   active ? "text-black/80" : "text-sky-200",
//                 ].join(" ")}
//               >
//                 {option.description}
//               </span>
//             </span>
//           </button>
//         );
//       })}
//     </div>
//   );
// }
import { AlertCircle, CalendarDays, CheckCircle2, Clock3 } from "lucide-react";

export default function FrequencySelector({
    options = [],
    value,
    onChange,
    statuses = {},
}) {
    return (
        <div className="mt-4 grid overflow-hidden rounded-xl border border-slate-700 bg-[#1b2638] p-1 grid-cols-1 sm:grid-cols-2 lg:grid-cols-6">
            {options.map((option) => {
                const active = value === option.id;
                const status = statuses[option.id];

                const ready = status?.ready;
                const incomplete = status?.incomplete;

                return (
                    <button
                        key={option.id}
                        type="button"
                        onClick={() => onChange(option.id)}
                        className={[
                            "relative flex items-start gap-3 rounded-lg px-5 py-4 text-left transition",
                            active
                                ? "bg-orange-500 text-black shadow-[0_0_25px_rgba(249,115,22,0.25)]"
                                : "text-slate-300 hover:bg-slate-800",
                            !active && ready ? "border border-emerald-500/50" : "",
                            !active && incomplete ? "border border-red-500/50" : "",
                        ].join(" ")}
                    >
                        <span className="absolute right-3 top-3">
                            {ready && (
                                <CheckCircle2
                                    className={[
                                        "h-4 w-4",
                                        active ? "text-black" : "text-emerald-400",
                                    ].join(" ")}
                                />
                            )}

                            {incomplete && (
                                <AlertCircle
                                    className={[
                                        "h-4 w-4",
                                        active ? "text-black" : "text-yellow-400",
                                    ].join(" ")}
                                />
                            )}
                        </span>

                        {option.id === "daily" ? (
                            <Clock3 className="mt-0.5 h-4 w-4 shrink-0" />
                        ) : (
                            <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" />
                        )}

                        <span>
                            <span className="block text-sm font-bold">{option.title}</span>

                            <span
                                className={[
                                    "mt-2 block text-xs",
                                    active ? "text-black/80" : "text-sky-200",
                                ].join(" ")}
                            >
                                {ready
                                    ? "Ready to send"
                                    : incomplete
                                        ? <span className={active ? "text-black/80" : "text-red-400"}>
  Incomplete setup
</span>
                                        : option.description}
                            </span>
                        </span>
                    </button>
                );
            })}
        </div>
    );
}