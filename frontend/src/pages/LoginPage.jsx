import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/authContext";

/**
 * LoginPage
 *
 * Renders inside AuthLayout's <Outlet />. Owns the login form's local
 * state and submission handling, delegating the actual authentication
 * call to AuthContext.login() - this page has no knowledge of tokens,
 * localStorage, or Axios; it only knows "call login, then navigate."
 */
function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Redirect back to wherever the user was trying to go before being
    // sent to /login (set by ProtectedRoute), defaulting to /
    const redirectTo = location.state?.from?.pathname || "/";

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!email || !password) {
            setError("Please enter both email and password");
            return;
        }

        setIsSubmitting(true);

        try {
            await login(email, password);
            navigate(redirectTo, { replace: true });
        } catch (err) {
            const message =
                err.response?.data?.message || "Invalid email or password";
            setError(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div>
            <h2 className="text-base font-semibold text-neutral-50 mb-1">
                Log in to Incidex
            </h2>
            <p className="text-sm text-neutral-500 mb-5">
                Enter your credentials to access your workspace.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="email" className="text-sm font-medium text-neutral-200">
                        Email
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        autoComplete="email"
                        className={[
                            "h-8 rounded-[4px] px-2.5 text-sm",
                            "border border-neutral-700 bg-neutral-900",
                            "text-neutral-100 placeholder:text-neutral-500",
                            "outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-600/15",
                            "transition-colors duration-150",
                        ].join(" ")}
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="password" className="text-sm font-medium text-neutral-200">
                        Password
                    </label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        autoComplete="current-password"
                        className={[
                            "h-8 rounded-[4px] px-2.5 text-sm",
                            "border border-neutral-700 bg-neutral-900",
                            "text-neutral-100 placeholder:text-neutral-500",
                            "outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-600/15",
                            "transition-colors duration-150",
                        ].join(" ")}
                    />
                </div>

                {error && (
                    <p className="text-sm text-red-500" role="alert">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className={[
                        "h-8 rounded-[4px] mt-1 text-sm font-medium",
                        "text-white bg-indigo-600 hover:bg-indigo-700",
                        "disabled:opacity-60 disabled:cursor-not-allowed",
                        "transition-colors duration-150",
                        "outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900",
                    ].join(" ")}
                >
                    {isSubmitting ? "Logging in…" : "Log in"}
                </button>
            </form>

            <p className="mt-5 text-center text-sm text-neutral-400">
                Don&apos;t have an account?{" "}
                <Link
                    to="/register"
                    className="font-medium text-indigo-400 hover:text-indigo-300 transition-colors duration-150"
                >
                    Create an account
                </Link>
            </p>
        </div>
    );
}

export default LoginPage;