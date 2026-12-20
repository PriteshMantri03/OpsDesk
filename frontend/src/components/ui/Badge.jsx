const COLOR_STYLES = {
    neutral: {
        bg: "bg-neutral-100 dark:bg-neutral-800",
        text: "text-neutral-600 dark:text-neutral-300",
        dot: "bg-neutral-400",
    },
    indigo: {
        bg: "bg-indigo-50 dark:bg-indigo-950",
        text: "text-indigo-700 dark:text-indigo-400",
        dot: "bg-indigo-600",
    },
    violet: {
        bg: "bg-violet-50 dark:bg-violet-950",
        text: "text-violet-700 dark:text-violet-400",
        dot: "bg-violet-600",
    },
    green: {
        bg: "bg-green-50 dark:bg-green-950",
        text: "text-green-700 dark:text-green-400",
        dot: "bg-green-600",
    },
    red: {
        bg: "bg-red-50 dark:bg-red-950",
        text: "text-red-700 dark:text-red-400",
        dot: "bg-red-600",
    },
    orange: {
        bg: "bg-orange-50 dark:bg-orange-950",
        text: "text-orange-700 dark:text-orange-400",
        dot: "bg-orange-600",
    },
    amber: {
        bg: "bg-amber-50 dark:bg-amber-950",
        text: "text-amber-700 dark:text-amber-400",
        dot: "bg-amber-600",
    },
    blue: {
        bg: "bg-blue-50 dark:bg-blue-950",
        text: "text-blue-700 dark:text-blue-400",
        dot: "bg-blue-600",
    },
};

function Badge({ children, color = "neutral", dot = false, shape = "rounded", className = "" }) {
    const styles = COLOR_STYLES[color] ?? COLOR_STYLES.neutral;
    const radiusClass = shape === "pill" ? "rounded-full" : "rounded-[4px]";

    return (
        <span
            className={[
                "inline-flex items-center gap-1.5 h-5 px-2",
                "text-[11px] font-medium leading-none",
                radiusClass,
                styles.bg,
                styles.text,
                className,
            ].join(" ")}
        >
            {dot && (
                <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full shrink-0 ${styles.dot}`}
                />
            )}
            {children}
        </span>
    );
}

export default Badge;