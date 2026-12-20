import { Outlet } from "react-router-dom";

/**
 * AuthLayout
 *
 * Layout shell for pre-authentication pages (Login, Register, Forgot
 * Password). Deliberately has NO Sidebar/Topbar - a user hasn't logged
 * in yet, so showing app navigation chrome they can't use would be
 * confusing and look broken (per Frontend Architecture §4).
 *
 * Purely structural - has no knowledge of auth state or form logic.
 * That belongs to AuthContext and the individual auth pages respectively.
 */
function AuthLayout() {
    return (
        <div className="flex items-center justify-center min-h-screen bg-neutral-950 px-4">
            <div className="w-full max-w-sm">
                {/* Product identity - kept minimal, no full navigation chrome */}
                <div className="mb-8 text-center">
                    <h1 className="text-lg font-semibold text-neutral-50">Incidex</h1>
                    <p className="mt-1 text-sm text-neutral-500">
                        From Report to Resolution.
                    </p>
                </div>

                {/* Individual auth pages (Login, Register, etc.) render here */}
                <div className="rounded-md border border-neutral-800 bg-neutral-900 px-6 py-6">
                    <Outlet />
                </div>
            </div>
        </div>
    );
}

export default AuthLayout;