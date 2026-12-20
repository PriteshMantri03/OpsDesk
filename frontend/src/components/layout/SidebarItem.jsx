import { NavLink } from "react-router-dom";

function SidebarItem({ to, label, icon: Icon, collapsed = false }) {
    return (
        <NavLink
            to={to}
            end
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
                [
                    "group relative flex items-center gap-2 h-8 rounded-[4px] px-2",
                    "text-sm font-normal outline-none",
                    "transition-colors duration-150",
                    "focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1",
                    isActive
                        ? "bg-neutral-100 text-neutral-800 font-medium dark:bg-neutral-800 dark:text-neutral-50"
                        : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-50",
                    collapsed ? "justify-center px-0" : "justify-start",
                ].join(" ")
            }
        >
            {({ isActive }) => (
                <>
                    {/* Active accent bar */}
                    <span
                        aria-hidden="true"
                        className={[
                            "absolute left-0 top-0 h-full w-[2px] rounded-full",
                            isActive ? "bg-indigo-600" : "bg-transparent",
                        ].join(" ")}
                    />

                    {Icon ? (
                        <Icon
                            size={16}
                            strokeWidth={1.5}
                            className="shrink-0"
                            aria-hidden="true"
                        />
                    ) : null}

                    {!collapsed && (
                        <span className="truncate">{label}</span>
                    )}

                    {/* Screen-reader label when collapsed (icon-only visually) */}
                    {collapsed && <span className="sr-only">{label}</span>}
                </>
            )}
        </NavLink>
    );
}

export default SidebarItem;