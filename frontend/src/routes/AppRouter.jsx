import { createBrowserRouter } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import AppLayout from "../layouts/AppLayout";
import ProtectedRoute from "./ProtectedRoute";
import RoleProtectedRoute from "./RoleProtectedRoute";

import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import DashboardPage from "../pages/DashboardPage";
import IncidentsPage from "../pages/IncidentsPage";
import IncidentDetailsPage from "../pages/IncidentDetailsPage";
import CreateIncidentPage from "../pages/CreateIncidentPage";
import AnalyticsPage from "../pages/AnalyticsPage";
import ProfilePage from "../pages/ProfilePage";
import SettingsPage from "../pages/SettingsPage";
import UsersPage from "../pages/UsersPage";
import TeamsPage from "../pages/TeamsPage";
import UnauthorizedPage from "../pages/UnauthorizedPage";
import NotFoundPage from "../pages/NotFoundPage";

/**
 * AppRouter
 *
 * Route tree structure:
 * - Public branch: AuthLayout wraps /login (and future /register etc.)
 * - Protected branch: ProtectedRoute gates the entire AppLayout tree,
 *   redirecting to /login if not authenticated
 * - /unauthorized and 404 sit outside both, rendered without app chrome
 */
const AppRouter = createBrowserRouter([
    // Public (pre-authentication) routes
    {
        element: <AuthLayout />,
        children: [
            { path: "/login", element: <LoginPage /> },
            { path: "/register", element: <RegisterPage /> },
        ],
    },

    // Protected (authenticated) routes
    {
        element: <ProtectedRoute />,
        children: [
            {
                path: "/",
                element: <AppLayout />,
                children: [
                    { index: true, element: <DashboardPage /> },
                    { path: "incidents", element: <IncidentsPage /> },
                    {
                        element: <RoleProtectedRoute allow={["admin", "manager", "engineer"]} />,
                        children: [
                            { path: "incidents/new", element: <CreateIncidentPage /> },
                        ],
                    },
                    { path: "incidents/:id", element: <IncidentDetailsPage /> },
                    { path: "analytics", element: <AnalyticsPage /> },
                    { path: "profile", element: <ProfilePage /> },
                    { path: "settings", element: <SettingsPage /> },
                    {
                        element: <RoleProtectedRoute allow={["admin"]} />,
                        children: [
                            { path: "users", element: <UsersPage /> },
                            { path: "teams", element: <TeamsPage /> },
                        ],
                    },
                ],
            },
        ],
    },

    // Standalone routes - no app chrome, no auth layout
    { path: "/unauthorized", element: <UnauthorizedPage /> },
    { path: "*", element: <NotFoundPage /> },
]);

export default AppRouter;