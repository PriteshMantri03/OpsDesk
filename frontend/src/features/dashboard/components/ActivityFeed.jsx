import ActivityFeedItem from "./ActivityFeedItem";

function ActivityFeed({ items = [], emptyLabel = "No recent activity" }) {
    return (
        <div className="rounded-md border border-neutral-100 dark:border-neutral-800 bg-white dark:bg-neutral-900">
            <div className="px-5 py-4 border-b border-neutral-100 dark:border-neutral-800">
                <h2 className="text-sm font-semibold text-neutral-800 dark:text-neutral-50">
                    Recent Activity
                </h2>
            </div>

            {items.length === 0 ? (
                <div className="px-5 py-8 text-center text-sm text-neutral-400 dark:text-neutral-500">
                    {emptyLabel}
                </div>
            ) : (
                <ul>
                    {items.map((item) => (
                        <ActivityFeedItem
                            key={item.id}
                            actor={item.actor}
                            action={item.action}
                            target={item.target}
                            time={item.time}
                        />
                    ))}
                </ul>
            )}
        </div>
    );
}

export default ActivityFeed;