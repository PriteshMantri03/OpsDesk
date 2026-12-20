function CommentCard({ author, time, content }) {
    return (
        <div className="flex gap-3 py-3 border-b border-neutral-100 dark:border-neutral-800 last:border-b-0">
            <span
                aria-hidden="true"
                className="h-7 w-7 rounded-full shrink-0 bg-neutral-200 dark:bg-neutral-700 mt-0.5"
            />

            <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                    <span className="text-sm font-medium text-neutral-800 dark:text-neutral-50">
                        {author}
                    </span>
                    <span className="text-xs text-neutral-400 dark:text-neutral-500">{time}</span>
                </div>

                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed whitespace-pre-line">
                    {content}
                </p>
            </div>
        </div>
    );
}

export default CommentCard;