import apiClient from "../../../lib/axios";

/**
 * authApi
 *
 * Raw API functions for the Auth feature. These are thin wrappers around
 * apiClient calls - no state management, no React, no business logic.
 * AuthContext (and future TanStack Query hooks) will call these functions.
 */

export const loginUser = async (credentials) => {
    const { data } = await apiClient.post("/auth/login", credentials);
    return data;
};

export const registerUser = async (userData) => {
    const { data } = await apiClient.post("/auth/register", userData);
    return data;
};

export const getCurrentUser = async () => {
    const response = await apiClient.get("/auth/me");
    return response.data;
};