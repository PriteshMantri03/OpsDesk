import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../../lib/axios";

const createIncident = async (payload) => {
    const response = await apiClient.post("/incidents", payload);
    return response.data;
};

/**
 * useCreateIncident
 *
 * Mutation for creating a new incident. On success, invalidates the
 * incidents list query so the new incident appears immediately when
 * the user is redirected back to the Incidents page.
 */
export function useCreateIncident() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createIncident,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["incidents"] });
        },
    });
}