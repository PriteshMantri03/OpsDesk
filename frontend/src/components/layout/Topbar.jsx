import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Bell, ChevronDown, Menu, LogOut } from "lucide-react";
import { useAuth } from "../../contexts/authContext";

function Topbar({
    breadcrumb = null,
    onSearchClick,
    onNotificationsClick,
    onMenuClick,
    className = "",
}) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);

    // Close the dropdown when clicking outside it
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <header
            className={[
                "flex items-center justify-between gap-3 h-12 shrink-0 px-3",
                "border-b border-neutral-100 dark:border-neutral-800",
                "bg-white dark:bg-neutral-900",
                className,
            ].join(" ")}
        >
            {/* Left: mobile menu toggle + breadcrumb */}
            <div className="flex items-center gap-2 min-w-0">
                {onMenuClick && (
                    <button
                        type="button"
                        onClick={onMenuClick}
                        aria-label="Toggle navigation menu"
                        className={[
                            "md:hidden flex items-center justify-center h-8 w-8 rounded-[4px]",
                            "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-800",
                            "dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-50",
                            "outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1",
                            "transition-colors duration-150",
                        ].join(" ")}
                    >
                        <Menu size={18} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                )}

                <div className="min-w-0 truncate text-sm text-neutral-500 dark:text-neutral-400">
                    {breadcrumb}
                </div>
            </div>

            {/* Right: search, notifications, profile */}
            <div className="flex items-center gap-1 shrink-0">
                <button
                    type="button"
                    onClick={onSearchClick}
                    aria-label="Search"
                    className={[
                        "flex items-center gap-2 h-8 rounded-[4px] px-2",
                        "text-sm text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800",
                        "dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-50",
                        "outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1",
                        "transition-colors duration-150",
                    ].join(" ")}
                >
                    <Search size={16} strokeWidth={1.5} aria-hidden="true" />
                    <span className="hidden sm:inline text-neutral-400">Search…</span>
                </button>

                <button
                    type="button"
                    onClick={onNotificationsClick}
                    aria-label="Notifications"
                    className={[
                        "flex items-center justify-center h-8 w-8 rounded-[4px]",
                        "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800",
                        "dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-50",
                        "outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1",
                        "transition-colors duration-150",
                    ].join(" ")}
                >
                    <Bell size={16} strokeWidth={1.5} aria-hidden="true" />
                </button>

                {/* Profile dropdown */}
                <div className="relative" ref={menuRef}>
                    <button
                        type="button"
                        onClick={() => setMenuOpen((prev) => !prev)}
                        aria-label="Open profile menu"
                        aria-expanded={menuOpen}
                        className={[
                            "flex items-center gap-1.5 h-8 rounded-[4px] pl-1 pr-2",
                            "text-neutral-600 hover:bg-neutral-50",
                            "dark:text-neutral-400 dark:hover:bg-neutral-800",
                            "outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1",
                            "transition-colors duration-150",
                        ].join(" ")}
                    >
                        <span
                            aria-hidden="true"
                            className={[
                                "flex items-center justify-center h-6 w-6 rounded-full",
                                "bg-neutral-200 text-neutral-600 text-xs font-medium",
                                "dark:bg-neutral-700 dark:text-neutral-200",
                            ].join(" ")}
                        >
                            {user?.firstName?.[0]?.toUpperCase() ?? "?"}
                        </span>
                        <ChevronDown size={14} strokeWidth={1.5} aria-hidden="true" />
                    </button>

                    {menuOpen && (
                        <div
                            className={[
                                "absolute right-0 top-9 w-48 rounded-md z-50",
                                "border border-neutral-100 dark:border-neutral-800",
                                "bg-white dark:bg-neutral-900 shadow-md",
                            ].join(" ")}
                        >
                            <div className="px-3 py-2.5 border-b border-neutral-100 dark:border-neutral-800">
                                <p className="text-sm font-medium text-neutral-800 dark:text-neutral-50 truncate">
                                    {user?.firstName} {user?.lastName}
                                </p>
                                <p className="text-xs text-neutral-400 dark:text-neutral-500 truncate">
                                    {user?.email}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className={[
                                    "flex items-center gap-2 w-full px-3 py-2 text-sm text-left",
                                    "text-red-600 dark:text-red-500",
                                    "hover:bg-neutral-50 dark:hover:bg-neutral-800",
                                    "transition-colors duration-150",
                                ].join(" ")}
                            >
                                <LogOut size={14} strokeWidth={1.5} aria-hidden="true" />
                                Log out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Topbar;