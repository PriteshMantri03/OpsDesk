import apiClient from "../../../lib/axios";

/**
 * teamApi
 *
 * Raw API functions for the Team entity. Only getTeams is needed today
 * (for the Create Incident form's team dropdown) - full CRUD functions
 * (create, update, member management) will be added here when Teams
 * management is built out in a later step, extending this file rather
 * than creating a new one.
 */

export const getTeams = async () => {
    const response = await apiClient.get("/teams");
    return response.data;
};

export const createTeam = async (payload) => {
    const response = await apiClient.post("/teams", payload);
    return response.data;
};

export const updateTeam = async (teamId, payload) => {
    const response = await apiClient.patch(`/teams/${teamId}`, payload);
    return response.data;
};

export const deleteTeam = async (teamId) => {
    const response = await apiClient.delete(`/teams/${teamId}`);
    return response.data;
};

export const addTeamMember = async (teamId, userId) => {
    const response = await apiClient.patch(`/teams/${teamId}/members`, { userId });
    return response.data;
};

export const removeTeamMember = async (teamId, userId) => {
    const response = await apiClient.delete(`/teams/${teamId}/members/${userId}`);
    return response.data;
};