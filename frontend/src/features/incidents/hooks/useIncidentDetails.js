import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getIncidentById,
    updateIncidentStatus,
    assignIncident,
    updateIncident,
} from "../api/incidentApi";
import { getCommentsForIncident, createComment } from "../api/commentApi";

/**
 * useIncidentDetails
 *
 * Fetches a single incident plus its comments together, and exposes
 * mutations for posting a comment, changing status, and assigning the
 * incident. All mutations invalidate the relevant queries on success
 * so the UI reflects the change immediately without a manual refetch.
 */
export function useIncidentDetails(incidentId) {
    const queryClient = useQueryClient();

    const incidentQuery = useQuery({
        queryKey: ["incident", incidentId],
        queryFn: () => getIncidentById(incidentId),
        enabled: !!incidentId,
    });

    const commentsQuery = useQuery({
        queryKey: ["incident", incidentId, "comments"],
        queryFn: () => getCommentsForIncident(incidentId),
        enabled: !!incidentId,
    });

    const addCommentMutation = useMutation({
        mutationFn: (content) => createComment(incidentId, content),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["incident", incidentId, "comments"] });
        },
    });

    const updateStatusMutation = useMutation({
        mutationFn: (status) => updateIncidentStatus(incidentId, status),
        onSuccess: () => {
            // Refetch the incident itself (status changed) AND the incidents
            // list (so the Incidents table reflects the new status too)
            queryClient.invalidateQueries({ queryKey: ["incident", incidentId] });
            queryClient.invalidateQueries({ queryKey: ["incidents"] });
        },
    });

    const assignMutation = useMutation({
        mutationFn: (assigneeId) => assignIncident(incidentId, assigneeId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["incident", incidentId] });
            queryClient.invalidateQueries({ queryKey: ["incidents"] });
        },
    });

    const updateMutation = useMutation({
        mutationFn: (payload) => updateIncident(incidentId, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["incident", incidentId] });
            queryClient.invalidateQueries({ queryKey: ["incidents"] });
        },
    });

    return {
        incident: incidentQuery.data?.incident ?? null,
        comments: commentsQuery.data?.comments ?? [],
        isLoading: incidentQuery.isLoading || commentsQuery.isLoading,
        isError: incidentQuery.isError || commentsQuery.isError,

        addComment: addCommentMutation.mutate,
        isAddingComment: addCommentMutation.isPending,

        updateStatus: updateStatusMutation.mutate,
        isUpdatingStatus: updateStatusMutation.isPending,
        updateStatusError: updateStatusMutation.error,

        assignTo: assignMutation.mutate,
        isAssigning: assignMutation.isPending,
        assignError: assignMutation.error,

        updateDetails: updateMutation.mutateAsync,
        isUpdatingDetails: updateMutation.isPending,
        updateDetailsError: updateMutation.error,
    };
}