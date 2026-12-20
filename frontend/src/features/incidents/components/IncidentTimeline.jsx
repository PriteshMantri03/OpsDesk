import TimelineItem from "./TimelineItem";

function IncidentTimeline({ items = [], emptyLabel = "No activity yet" }) {
    return (
        <div className="rounded-md border border-neutral-100 dark:border-neutral-800 bg-white dark:bg-neutral-900">
            <div className="px-5 py-4 border-b border-neutral-100 dark:border-neutral-800">
                <h2 className="text-sm font-semibold text-neutral-800 dark:text-neutral-50">
                    Activity Timeline
                </h2>
            </div>

            <div className="px-5 py-4">
                {items.length === 0 ? (
                    <p className="text-sm text-neutral-400 dark:text-neutral-500 text-center py-6">
                        {emptyLabel}
                    </p>
                ) : (
                    items.map((item, index) => (
                        <TimelineItem
                            key={item.id}
                            actor={item.actor}
                            action={item.action}
                            detail={item.detail}
                            time={item.time}
                            isLast={index === items.length - 1}
                        />
                    ))
                )}
            </div>
        </div>
    );
}

export default IncidentTimeline;