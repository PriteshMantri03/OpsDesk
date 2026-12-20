import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import EmptyState from "../components/shared/EmptyState";

/**
 * UnauthorizedPage
 *
 * Shown when an authenticated user lacks the role required for a route
 * (RoleProtectedRoute). Deliberately distinct from NotFoundPage - this
 * is a permission gap, not a missing page, per UX Architecture §3/11.
 */
function UnauthorizedPage() {
    return (
        <div className="flex flex-col h-full">
            <div className="flex-1 flex items-center justify-center">
                <EmptyState
                    icon={ShieldAlert}
                    title="You don't have permission to view this"
                    description="This page requires a role your account doesn't currently have. Contact an administrator if you believe this is a mistake."
                    action={
                        <Link
                            to="/"
                            className={[
                                "inline-flex items-center h-8 rounded-[4px] px-3.5",
                                "text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700",
                                "transition-colors duration-150",
                                "outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2",
                            ].join(" ")}
                        >
                            Back to Dashboard
                        </Link>
                    }
                />
            </div>
        </div>
    );
}

export default UnauthorizedPage;