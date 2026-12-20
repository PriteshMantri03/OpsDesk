import { createContext, useContext, useState, useEffect } from "react";
import { loginUser, registerUser, getCurrentUser } from "../features/auth/api/authApi";

/**
 * AuthContext
 *
 * Holds the authenticated user's state and exposes login/logout actions.
 * This is the single source of truth for "who is logged in" across the app -
 * consumed by ProtectedRoute/RoleProtectedRoute for route guarding, and by
 * the Sidebar/Topbar for user-specific UI.
 *
 * Token is persisted in localStorage (see axios.js) for simplicity;
 * this context re-derives the user by calling /api/auth/me on app load,
 * so a page refresh doesn't lose the session as long as the token is valid.
 */

const AuthContext = createContext(undefined);

const TOKEN_KEY = "incidex_token";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true); // true during initial session bootstrap

    // On app load, if a token exists, verify it and fetch the current user
    useEffect(() => {
        const bootstrapSession = async () => {
            const token = localStorage.getItem(TOKEN_KEY);

            if (!token) {
                setIsLoading(false);
                return;
            }

            try {
                const data = await getCurrentUser();
                setUser(data.user);
            } catch {
                // Token invalid/expired - axios interceptor already cleared it
                setUser(null);
            } finally {
                setIsLoading(false);
            }
        };

        bootstrapSession();
    }, []);

    const login = async (email, password) => {
        const data = await loginUser({
            email,
            password,
        });

        localStorage.setItem(TOKEN_KEY, data.token);
        setUser(data.user);

        return data.user;
    };

    const register = async ({ firstName, lastName, email, password }) => {
        const data = await registerUser({
            firstName,
            lastName,
            email,
            password,
        });

        localStorage.setItem(TOKEN_KEY, data.token);
        setUser(data.user);

        return data.user;
    };

    const logout = () => {
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
    };

    const isAuthenticated = user !== null;

    const value = {
        user,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}