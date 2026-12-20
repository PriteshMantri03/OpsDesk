function TimelineItem({ actor, action, detail, time, isLast = false }) {
    return (
        <div className="flex gap-3">
            {/* Dot + connecting line */}
            <div className="flex flex-col items-center">
                <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-neutral-300 dark:bg-neutral-600 mt-1.5 shrink-0"
                />
                {!isLast && (
                    <span
                        aria-hidden="true"
                        className="w-px flex-1 bg-neutral-100 dark:bg-neutral-800 mt-1"
                    />
                )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 pb-4">
                <p className="text-sm text-neutral-700 dark:text-neutral-200">
                    <span className="font-medium text-neutral-800 dark:text-neutral-50">
                        {actor}
                    </span>{" "}
                    {action}
                    {detail && (
                        <>
                            {" "}
                            <span className="font-medium text-neutral-800 dark:text-neutral-50">
                                {detail}
                            </span>
                        </>
                    )}
                </p>
                <span className="text-xs text-neutral-400 dark:text-neutral-500">{time}</span>
            </div>
        </div>
    );
}

export default TimelineItem;