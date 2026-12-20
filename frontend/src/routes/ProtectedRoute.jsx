import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/authContext";

/**
 * ProtectedRoute
 *
 * Gates access to the entire authenticated route tree (wraps AppLayout).
 * A single check point here - per Frontend Architecture §3 - rather than
 * scattering auth checks across individual pages.
 *
 * While the session bootstrap (AuthContext's initial /api/auth/me call)
 * is still in progress, we show a minimal loading state rather than
 * redirecting prematurely - otherwise a genuinely logged-in user would
 * flash to /login before their session is confirmed.
 */
function ProtectedRoute() {
    const { isAuthenticated, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-neutral-950">
                <p className="text-sm text-neutral-500">Loading…</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        // Preserve the attempted destination so LoginPage can send the
        // user back here after a successful login
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;