function PageHeader({ title, subtitle, actions = null }) {
    return (
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-neutral-100 dark:border-neutral-800">
            <div className="min-w-0">
                <h1 className="text-xl font-semibold text-neutral-800 dark:text-neutral-50 truncate">
                    {title}
                </h1>
                {subtitle && (
                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                        {subtitle}
                    </p>
                )}
            </div>

            {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </div>
    );
}

export default PageHeader;