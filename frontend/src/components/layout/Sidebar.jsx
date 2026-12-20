import { ChevronsLeft, ChevronsRight } from "lucide-react";
import SidebarItem from "./SidebarItem";

function Sidebar({ items = [], collapsed = false, onToggleCollapse, className = "" }) {
    return (
        <aside
            aria-label="Primary"
            className={[
                "flex flex-col h-full shrink-0",
                "border-r border-neutral-100 dark:border-neutral-800",
                "bg-neutral-50 dark:bg-neutral-950",
                "transition-all duration-150",
                collapsed ? "w-14" : "w-60",
                className,
            ].join(" ")}
        >
            {/* Nav */}
            <nav
                className={[
                    "flex-1 overflow-y-auto overflow-x-hidden",
                    "px-2 py-3",
                ].join(" ")}
            >
                <ul className="flex flex-col gap-1">
                    {items.map((item) => (
                        <li key={item.to}>
                            <SidebarItem
                                to={item.to}
                                label={item.label}
                                icon={item.icon}
                                collapsed={collapsed}
                            />
                        </li>
                    ))}
                </ul>
            </nav>

            {/* Collapse toggle */}
            {onToggleCollapse && (
                <div className="border-t border-neutral-100 dark:border-neutral-800 p-2">
                    <button
                        type="button"
                        onClick={onToggleCollapse}
                        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        className={[
                            "flex items-center gap-2 h-8 w-full rounded-[4px] px-2",
                            "text-sm text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800",
                            "dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-50",
                            "outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1",
                            "transition-colors duration-150",
                            collapsed ? "justify-center px-0" : "justify-start",
                        ].join(" ")}
                    >
                        {collapsed ? (
                            <ChevronsRight size={16} strokeWidth={1.5} aria-hidden="true" />
                        ) : (
                            <>
                                <ChevronsLeft size={16} strokeWidth={1.5} aria-hidden="true" />
                                <span>Collapse</span>
                            </>
                        )}
                    </button>
                </div>
            )}
        </aside>
    );
}

export default Sidebar;