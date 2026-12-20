import { ChevronLeft, ChevronRight } from "lucide-react";

function Pagination({
    currentPage,
    totalPages,
    onPageChange,
    totalItems,
    pageSize,
    className = "",
}) {
    const canGoPrev = currentPage > 1;
    const canGoNext = currentPage < totalPages;

    const rangeLabel =
        totalItems != null && pageSize != null
            ? (() => {
                const start = (currentPage - 1) * pageSize + 1;
                const end = Math.min(currentPage * pageSize, totalItems);
                return `Showing ${start}–${end} of ${totalItems}`;
            })()
            : null;

    return (
        <div
            className={[
                "flex items-center justify-between gap-3 px-5 py-3",
                "border-t border-neutral-100 dark:border-neutral-800",
                className,
            ].join(" ")}
        >
            {rangeLabel && (
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                    {rangeLabel}
                </span>
            )}

            <div className="flex items-center gap-2 ml-auto">
                <button
                    type="button"
                    disabled={!canGoPrev}
                    onClick={() => canGoPrev && onPageChange(currentPage - 1)}
                    aria-label="Previous page"
                    className={[
                        "flex items-center justify-center h-7 w-7 rounded-[4px]",
                        "text-neutral-500 dark:text-neutral-400",
                        canGoPrev
                            ? "hover:bg-neutral-50 hover:text-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-50"
                            : "opacity-40 cursor-not-allowed",
                        "outline-none focus-visible:ring-2 focus-visible:ring-indigo-600",
                        "transition-colors duration-150",
                    ].join(" ")}
                >
                    <ChevronLeft size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>

                <span className="text-xs text-neutral-500 dark:text-neutral-400 px-1 tabular-nums">
                    Page {currentPage} of {totalPages}
                </span>

                <button
                    type="button"
                    disabled={!canGoNext}
                    onClick={() => canGoNext && onPageChange(currentPage + 1)}
                    aria-label="Next page"
                    className={[
                        "flex items-center justify-center h-7 w-7 rounded-[4px]",
                        "text-neutral-500 dark:text-neutral-400",
                        canGoNext
                            ? "hover:bg-neutral-50 hover:text-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-50"
                            : "opacity-40 cursor-not-allowed",
                        "outline-none focus-visible:ring-2 focus-visible:ring-indigo-600",
                        "transition-colors duration-150",
                    ].join(" ")}
                >
                    <ChevronRight size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}

export default Pagination;