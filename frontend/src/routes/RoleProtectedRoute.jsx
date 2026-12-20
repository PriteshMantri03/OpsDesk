import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/authContext";

/**
 * RoleProtectedRoute
 *
 * Restricts access to specific roles, composed INSIDE the already-
 * authenticated route tree (must sit under ProtectedRoute, never
 * standalone - it assumes a user is already logged in).
 *
 * Redirects to /unauthorized (distinct from /login) since this is a
 * permission gap, not an authentication gap - per UX Architecture §3/11.
 *
 * Usage in the router:
 *   <Route element={<RoleProtectedRoute allow={["admin"]} />}>
 *       <Route path="admin/users" element={<AdminUsersPage />} />
 *   </Route>
 */
function RoleProtectedRoute({ allow = [] }) {
    const { user } = useAuth();

    // If somehow reached without a user (shouldn't happen if nested
    // correctly under ProtectedRoute), fail safe by denying access
    if (!user || !allow.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
}

export default RoleProtectedRoute;