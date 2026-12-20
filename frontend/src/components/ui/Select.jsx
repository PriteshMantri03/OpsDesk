import { ChevronDown } from "lucide-react";

/**
 * Select
 *
 * Generic, domain-agnostic dropdown/select primitive.
 * Built on a native <select> for accessibility/keyboard support out of
 * the box, styled to match the Design System's input conventions.
 * Purely controlled — no filtering logic, no data fetching.
 *
 * Props:
 * - value: string (required) — controlled selected value
 * - onChange: function(string) (required) — called with new value
 * - options: Array<{ value: string, label: string }> (required)
 * - placeholder: string (optional) — rendered as a disabled first option
 *                when value is empty
 * - className: string (optional)
 */
function Select({ value, onChange, options = [], placeholder, allowClear = false, className = "" }) {
    return (
        <div className={["relative inline-flex items-center", className].join(" ")}>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className={[
                    "h-8 rounded-[4px] pl-2.5 pr-7 appearance-none",
                    "border border-neutral-200 dark:border-neutral-700",
                    "bg-white dark:bg-neutral-900",
                    "text-sm text-neutral-700 dark:text-neutral-200",
                    "outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-600/15",
                    "transition-colors duration-150",
                ].join(" ")}
            >
                {placeholder && (
                    <option value="" disabled={!allowClear}>
                        {placeholder}
                    </option>
                )}
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>

            <ChevronDown
                size={14}
                strokeWidth={1.5}
                className="pointer-events-none absolute right-2 text-neutral-400 dark:text-neutral-500"
                aria-hidden="true"
            />
        </div>
    );
}

export default Select;