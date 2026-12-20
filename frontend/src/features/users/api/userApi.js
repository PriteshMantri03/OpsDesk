import apiClient from "../../../lib/axios";

/**
 * userApi
 *
 * Raw API functions for the User entity (separate from Auth - this
 * covers general user listing/management, not login/session).
 * Only getUsers is needed today (for the Create Incident form's
 * assignee dropdown) - role management, deactivation, etc. will be
 * added here when the Admin Users page is built later.
 */

export const getUsers = async (params = {}) => {
    const response = await apiClient.get("/users", { params });
    return response.data;
};

export const updateUserRole = async (userId, role) => {
    const response = await apiClient.patch(`/users/${userId}/role`, { role });
    return response.data;
};

export const deactivateUser = async (userId) => {
    const response = await apiClient.patch(`/users/${userId}/deactivate`);
    return response.data;
};

export const reactivateUser = async (userId) => {
    const response = await apiClient.patch(`/users/${userId}/reactivate`);
    return response.data;
};