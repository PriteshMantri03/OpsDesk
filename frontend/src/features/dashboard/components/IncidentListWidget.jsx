import { ChevronRight } from "lucide-react";

const PRIORITY_STYLES = {
    critical: "bg-red-600",
    high: "bg-orange-600",
    medium: "bg-amber-600",
    low: "bg-blue-600",
};

function IncidentListWidget({ title, items = [], emptyLabel = "Nothing here right now", onItemClick }) {
    return (
        <div className="rounded-md border border-neutral-100 dark:border-neutral-800 bg-white dark:bg-neutral-900">
            <div className="px-5 py-4 border-b border-neutral-100 dark:border-neutral-800">
                <h2 className="text-sm font-semibold text-neutral-800 dark:text-neutral-50">
                    {title}
                </h2>
            </div>

            {items.length === 0 ? (
                <div className="px-5 py-8 text-center text-sm text-neutral-400 dark:text-neutral-500">
                    {emptyLabel}
                </div>
            ) : (
                <ul>
                    {items.map((item) => (
                        <li key={item.id}>
                            <button
                                type="button"
                                onClick={() => onItemClick?.(item)}
                                className={[
                                    "flex items-center gap-3 w-full px-5 py-2.5",
                                    "text-left border-b border-neutral-100 dark:border-neutral-800 last:border-b-0",
                                    "hover:bg-neutral-50 dark:hover:bg-neutral-800/60",
                                    "transition-colors duration-150",
                                    "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600",
                                    onItemClick ? "cursor-pointer" : "",
                                ].join(" ")}
                            >
                                <span
                                    aria-hidden="true"
                                    className={`h-2 w-2 rounded-full shrink-0 ${PRIORITY_STYLES[item.priority] ?? "bg-neutral-300"
                                        }`}
                                />

                                <span className="flex-1 min-w-0 truncate text-sm text-neutral-700 dark:text-neutral-200">
                                    {item.title}
                                </span>

                                <span className="text-xs text-neutral-400 dark:text-neutral-500 shrink-0">
                                    {item.age}
                                </span>

                                <ChevronRight
                                    size={14}
                                    strokeWidth={1.5}
                                    className="text-neutral-300 dark:text-neutral-600 shrink-0"
                                    aria-hidden="true"
                                />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default IncidentListWidget;