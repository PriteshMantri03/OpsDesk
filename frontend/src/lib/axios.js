import axios from "axios";

/**
 * Centralized Axios instance for all API calls.
 * Base URL points to the backend; adjust via env var for prod builds.
 *
 * Responsibilities kept strictly to HTTP concerns:
 * - Attaching the auth token to outgoing requests
 * - Clearing an invalid/expired token on 401
 * It does NOT handle navigation/redirects - that's left to AuthContext
 * or the calling component, per separation of concerns.
 */

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
    withCredentials: true, // no-op for JWT today, but ready for cookie-based auth later
    headers: {
        "Content-Type": "application/json",
    },
});

// Attach the token to every outgoing request, if one exists
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("incidex_token");
        if (token) {
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// On a 401, clear the stored token - but let the caller decide what to do next
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("incidex_token");
        }
        return Promise.reject(error);
    }
);

export default apiClient;