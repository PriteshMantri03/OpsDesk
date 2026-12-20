import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/authContext";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

/**
 * RegisterPage
 *
 * Renders inside AuthLayout's <Outlet />. Handles client-side validation
 * and delegates user creation to AuthContext.register(), then navigates
 * to the dashboard (/) on success.
 */
function RegisterPage() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const trimmedFirstName = firstName.trim();
        const trimmedLastName = lastName.trim();
        const trimmedEmail = email.trim();

        if (!trimmedFirstName || !trimmedLastName || !trimmedEmail || !password || !confirmPassword) {
            setError("Please fill in all required fields");
            return;
        }

        if (!EMAIL_REGEX.test(trimmedEmail)) {
            setError("Please enter a valid email address");
            return;
        }

        if (password.length < 8) {
            setError("Password must be at least 8 characters long");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setIsSubmitting(true);

        try {
            await register({
                firstName: trimmedFirstName,
                lastName: trimmedLastName,
                email: trimmedEmail,
                password,
            });
            navigate("/", { replace: true });
        } catch (err) {
            const message =
                err.response?.data?.message || "Unable to create account. Please try again.";
            setError(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClassName = [
        "h-8 rounded-[4px] px-2.5 text-sm",
        "border border-neutral-700 bg-neutral-900",
        "text-neutral-100 placeholder:text-neutral-500",
        "outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-600/15",
        "transition-colors duration-150",
    ].join(" ");

    return (
        <div>
            <h2 className="text-base font-semibold text-neutral-50 mb-1">
                Create an account
            </h2>
            <p className="text-sm text-neutral-500 mb-5">
                Sign up to start reporting and managing incidents.
            </p>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="firstName" className="text-sm font-medium text-neutral-200">
                            First name
                        </label>
                        <input
                            id="firstName"
                            type="text"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            placeholder="Jane"
                            autoComplete="given-name"
                            required
                            className={inputClassName}
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="lastName" className="text-sm font-medium text-neutral-200">
                            Last name
                        </label>
                        <input
                            id="lastName"
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            placeholder="Doe"
                            autoComplete="family-name"
                            required
                            className={inputClassName}
                        />
                    </div>
                </div>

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
                        required
                        className={inputClassName}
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
                        placeholder="At least 8 characters"
                        autoComplete="new-password"
                        required
                        className={inputClassName}
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="confirmPassword" className="text-sm font-medium text-neutral-200">
                        Confirm password
                    </label>
                    <input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        autoComplete="new-password"
                        required
                        className={inputClassName}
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
                    {isSubmitting ? "Creating account…" : "Create account"}
                </button>
            </form>

            <p className="mt-5 text-center text-sm text-neutral-400">
                Already have an account?{" "}
                <Link
                    to="/login"
                    className="font-medium text-indigo-400 hover:text-indigo-300 transition-colors duration-150"
                >
                    Log in
                </Link>
            </p>
        </div>
    );
}

export default RegisterPage;
