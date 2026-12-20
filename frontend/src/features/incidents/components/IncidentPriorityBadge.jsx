const PRIORITY_CONFIG = {
    critical: { label: "Critical", bar: "bg-red-600", text: "text-red-600 dark:text-red-500" },
    high: { label: "High", bar: "bg-orange-600", text: "text-orange-600 dark:text-orange-500" },
    medium: { label: "Medium", bar: "bg-amber-600", text: "text-amber-600 dark:text-amber-500" },
    low: { label: "Low", bar: "bg-blue-600", text: "text-blue-600 dark:text-blue-500" },
};

function IncidentPriorityBadge({ priority }) {
    const config = PRIORITY_CONFIG[priority] ?? {
        label: priority,
        bar: "bg-neutral-400",
        text: "text-neutral-500",
    };

    return (
        <span className="inline-flex items-center gap-2">
            <span
                aria-hidden="true"
                className={`h-3 w-[3px] rounded-full shrink-0 ${config.bar}`}
            />
            <span className={`text-xs font-medium ${config.text}`}>{config.label}</span>
        </span>
    );
}

export default IncidentPriorityBadge;