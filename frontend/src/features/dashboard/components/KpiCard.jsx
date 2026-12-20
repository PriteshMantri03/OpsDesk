function KpiCard({ label, value, icon: Icon, tone = "default", helperText }) {
    const valueToneClass =
        tone === "critical"
            ? "text-red-600 dark:text-red-500"
            : "text-neutral-800 dark:text-neutral-50";

    return (
        <div
            className={[
                "flex flex-col gap-2 rounded-md border border-neutral-100 dark:border-neutral-800",
                "bg-white dark:bg-neutral-900",
                "px-5 py-4",
            ].join(" ")}
        >
            <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                    {label}
                </span>
                {Icon && (
                    <Icon
                        size={16}
                        strokeWidth={1.5}
                        className="text-neutral-400 dark:text-neutral-500"
                        aria-hidden="true"
                    />
                )}
            </div>

            <div className={`text-2xl font-semibold leading-8 ${valueToneClass}`}>
                {value}
            </div>

            {helperText && (
                <span className="text-xs text-neutral-400 dark:text-neutral-500">
                    {helperText}
                </span>
            )}
        </div>
    );
}

export default KpiCard;