import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getTeams,
    createTeam,
    updateTeam,
    deleteTeam,
    addTeamMember,
    removeTeamMember,
} from "../api/teamApi";

/**
 * useTeams
 *
 * Fetches all teams. Used for the Create Incident form's team
 * dropdown and the Admin Teams management page.
 */
export function useTeams() {
    return useQuery({
        queryKey: ["teams"],
        queryFn: getTeams,
    });
}

export function useCreateTeam() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload) => createTeam(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["teams"] });
        },
    });
}

export function useUpdateTeam() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ teamId, payload }) => updateTeam(teamId, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["teams"] });
        },
    });
}

export function useDeleteTeam() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (teamId) => deleteTeam(teamId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["teams"] });
        },
    });
}

export function useAddTeamMember() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ teamId, userId }) => addTeamMember(teamId, userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["teams"] });
        },
    });
}

export function useRemoveTeamMember() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ teamId, userId }) => removeTeamMember(teamId, userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["teams"] });
        },
    });
}