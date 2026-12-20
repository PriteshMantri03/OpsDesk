import { Search, X } from "lucide-react";

function SearchInput({ value, onChange, placeholder = "Search…", onClear, className = "" }) {
    return (
        <div
            className={[
                "flex items-center gap-2 h-8 rounded-[4px] px-2.5",
                "border border-neutral-200 dark:border-neutral-700",
                "bg-white dark:bg-neutral-900",
                "focus-within:border-indigo-600 focus-within:ring-[3px] focus-within:ring-indigo-600/15",
                "transition-colors duration-150",
                className,
            ].join(" ")}
        >
            <Search
                size={14}
                strokeWidth={1.5}
                className="text-neutral-400 dark:text-neutral-500 shrink-0"
                aria-hidden="true"
            />

            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className={[
                    "flex-1 min-w-0 bg-transparent text-sm outline-none",
                    "text-neutral-800 dark:text-neutral-50",
                    "placeholder:text-neutral-400 dark:placeholder:text-neutral-500",
                ].join(" ")}
            />

            {onClear && value && (
                <button
                    type="button"
                    onClick={onClear}
                    aria-label="Clear search"
                    className={[
                        "flex items-center justify-center h-4 w-4 rounded-full shrink-0",
                        "text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100",
                        "dark:text-neutral-500 dark:hover:text-neutral-300 dark:hover:bg-neutral-800",
                        "transition-colors duration-150",
                    ].join(" ")}
                >
                    <X size={12} strokeWidth={1.5} aria-hidden="true" />
                </button>
            )}
        </div>
    );
}

export default SearchInput;