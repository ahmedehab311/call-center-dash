import { CalendarDays, Clock3 } from "lucide-react";

export default function FrequencySelector({ options, value, onChange }) {
    return (
        <div className="mt-3 grid overflow-hidden rounded-xl border border-slate-700 bg-[#1b2638] p-1 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {options.map((option) => {
                const active = value === option.id;

                return (
                    <button
                        key={option.id}
                        type="button"
                        onClick={() => onChange(option.id)}
                        className={[
                            "flex items-start gap-3 rounded-lg px-5 py-4 text-left transition",
                            active
                                ? "bg-orange-500 text-black"
                                : "text-slate-300 hover:bg-slate-800",
                        ].join(" ")}
                    >
                        {option.id === "daily" ? (
                            <Clock3 className="mt-0.5 h-4 w-4 shrink-0" />
                        ) : (
                            <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" />
                        )}

                        <span>
                            <span className="block text-sm font-bold">{option?.title}</span>
                            <span
                                className={[
                                    "mt-2 block text-xs",
                                    active ? "text-black/80" : "text-slate-400",
                                ].join(" ")}
                            >
                                {option?.description}
                            </span>
                        </span>
                    </button>
                );
            })}
        </div>
    );
}