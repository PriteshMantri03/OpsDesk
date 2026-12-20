import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import {
    LayoutDashboard,
    AlertCircle,
    BarChart3,
    User,
    Settings,
    Users,
    Layers,
} from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import { useAuth } from "../contexts/authContext";

const BASE_NAV_ITEMS = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard },
    { to: "/incidents", label: "Incidents", icon: AlertCircle },
    { to: "/analytics", label: "Analytics", icon: BarChart3 },
    { to: "/profile", label: "Profile", icon: User },
    { to: "/settings", label: "Settings", icon: Settings },
];

const ADMIN_NAV_ITEMS = [
    { to: "/teams", label: "Teams", icon: Layers },
    { to: "/users", label: "Users", icon: Users },
];

function AppLayout() {
    const { user } = useAuth();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const location = useLocation();

    const navItems =
        user?.role === "admin"
            ? [...BASE_NAV_ITEMS, ...ADMIN_NAV_ITEMS]
            : BASE_NAV_ITEMS;

    const activeItem = navItems.find((item) =>
        item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to)
    );

    return (
        <div className="flex h-screen w-full bg-white dark:bg-neutral-950">
            {/* Desktop sidebar */}
            <Sidebar
                items={navItems}
                collapsed={collapsed}
                onToggleCollapse={() => setCollapsed((prev) => !prev)}
                className="hidden md:flex"
            />

            {/* Mobile sidebar overlay */}
            {mobileOpen && (
                <div className="fixed inset-0 z-40 flex md:hidden">
                    <div
                        className="fixed inset-0 bg-neutral-900/40"
                        onClick={() => setMobileOpen(false)}
                        aria-hidden="true"
                    />
                    <Sidebar
                        items={navItems}
                        collapsed={false}
                        className="relative z-50 flex"
                    />
                </div>
            )}

            {/* Main column */}
            <div className="flex flex-col flex-1 min-w-0">
                <Topbar
                    breadcrumb={activeItem?.label}
                    onMenuClick={() => setMobileOpen((prev) => !prev)}
                />

                <main className="flex-1 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AppLayout;