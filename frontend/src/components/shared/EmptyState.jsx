function EmptyState({ icon: Icon, title, description, action = null }) {
    return (
        <div className="flex flex-col items-center justify-center text-center px-6 py-16">
            {Icon && (
                <Icon
                    size={28}
                    strokeWidth={1.5}
                    className="mb-3 text-neutral-300 dark:text-neutral-600"
                    aria-hidden="true"
                />
            )}

            <p className="text-sm font-medium text-neutral-600 dark:text-neutral-300">
                {title}
            </p>

            {description && (
                <p className="mt-1 text-sm text-neutral-400 dark:text-neutral-500 max-w-sm">
                    {description}
                </p>
            )}

            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}

export default EmptyState;