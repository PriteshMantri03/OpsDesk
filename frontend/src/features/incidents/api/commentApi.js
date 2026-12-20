import apiClient from "../../../lib/axios";

/**
 * commentApi
 *
 * Raw API functions for the Comment entity. Kept separate from
 * incidentApi.js even though comments are nested under incident routes
 * on the backend - Comment is its own model/entity, and this file will
 * likely grow (edit, delete, reactions) independently of Incident's
 * own API surface.
 */

export const getCommentsForIncident = async (incidentId) => {
    const response = await apiClient.get(`/incidents/${incidentId}/comments`);
    return response.data;
};

export const createComment = async (incidentId, content) => {
    const response = await apiClient.post(`/incidents/${incidentId}/comments`, { content });
    return response.data;
};