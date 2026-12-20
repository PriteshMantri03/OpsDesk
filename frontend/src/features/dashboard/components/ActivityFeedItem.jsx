function ActivityFeedItem({ actor, action, target, time }) {
    return (
        <li className="flex items-start gap-3 px-5 py-2.5 border-b border-neutral-100 dark:border-neutral-800 last:border-b-0">
            <span
                aria-hidden="true"
                className="h-6 w-6 rounded-full shrink-0 bg-neutral-200 dark:bg-neutral-700 mt-0.5"
            />

            <div className="min-w-0 flex-1">
                <p className="text-sm text-neutral-700 dark:text-neutral-200 truncate">
                    <span className="font-medium text-neutral-800 dark:text-neutral-50">
                        {actor}
                    </span>{" "}
                    {action}{" "}
                    <span className="font-medium text-neutral-800 dark:text-neutral-50">
                        {target}
                    </span>
                </p>
            </div>

            <span className="text-xs text-neutral-400 dark:text-neutral-500 shrink-0 mt-0.5">
                {time}
            </span>
        </li>
    );
}

export default ActivityFeedItem;