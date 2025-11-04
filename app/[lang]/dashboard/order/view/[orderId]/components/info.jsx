export function Info({ label, value, align = "left" }) {
    const isRight = align === "right";

    if (label?.toLowerCase() === "status") {
      
        return (
            <div className={`space-y-1 ${isRight ? "text-right" : "text-left"}`}>
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <span
                    className={`inline-block px-3 py-1 text-sm font-medium rounded-full`}
                >
                    {value || "-"}
                </span>
            </div>
        );
    }

    return (
        <div className={`space-y-1 ${isRight ? "text-right" : "text-left"}`}>
            <p className="text-sm font-semibold  text-foreground capitalize ">{label}</p>
            <p className="text-sm font-medium text-muted-foreground ">{value || "-"}</p>
        </div>
    );
}
