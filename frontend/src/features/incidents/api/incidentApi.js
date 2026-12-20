import apiClient from "../../../lib/axios";

/**
 * incidentApi
 *
 * Raw API functions for the Incidents feature. Thin wrappers around
 * apiClient - no state, no business logic. Consumed by TanStack Query
 * hooks (useIncidents, etc.), never called directly from components.
 */

export const getIncidents = async (params = {}) => {
    const response = await apiClient.get("/incidents", { params });
    return response.data;
};

export const getIncidentById = async (id) => {
    const response = await apiClient.get(`/incidents/${id}`);
    return response.data;
};

export const updateIncidentStatus = async (incidentId, status) => {
    const response = await apiClient.patch(`/incidents/${incidentId}/status`, { status });
    return response.data;
};

export const assignIncident = async (incidentId, assigneeId) => {
    const response = await apiClient.patch(`/incidents/${incidentId}/assign`, { assigneeId });
    return response.data;
};

export const updateIncident = async (incidentId, payload) => {
    const response = await apiClient.patch(`/incidents/${incidentId}`, payload);
    return response.data;
};