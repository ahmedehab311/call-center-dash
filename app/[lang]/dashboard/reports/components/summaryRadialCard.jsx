function SummaryRadialCard({
    title,
    value,
    subtitle,
    progress = 0,
    hint,
}) {
    const safeProgress = Math.max(0, Math.min(100, Number(progress) || 0));
    const size = 168;
    const stroke = 12;
    const radius = (size - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference - (safeProgress / 100) * circumference;

    return (
        <div className="rounded-2xl border min-h-[260px] px-5 py-4 flex flex-col">
            <div className="text-sm font-semibold">{title}</div>

            <div className="flex-1 flex items-center justify-center">
                <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
                    <svg
                        width={size}
                        height={size}
                        viewBox={`0 0 ${size} ${size}`}
                        className="-rotate-90"
                    >
                        <circle
                            cx={size / 2}
                            cy={size / 2}
                            r={radius}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={stroke}
                            className="opacity-10"
                        />
                        <circle
                            cx={size / 2}
                            cy={size / 2}
                            r={radius}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={stroke}
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={dashOffset}
                            className="transition-all duration-500"
                        />
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                        <div className="text-3xl font-bold leading-none">{value}</div>
                        {subtitle ? (
                            <div className="mt-2 text-xs opacity-70 leading-tight">{subtitle}</div>
                        ) : null}
                    </div>
                </div>
            </div>

            {hint ? (
                <div className="text-center text-xs opacity-60 mt-2">{hint}</div>
            ) : null}
        </div>
    );
}


export default SummaryRadialCard;