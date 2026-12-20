import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getUsers,
    updateUserRole,
    deactivateUser,
    reactivateUser,
} from "../api/userApi";

/**
 * useUsers
 *
 * Fetches users, optionally filtered (e.g. by active status). Used
 * today for the Create Incident form's assignee dropdown and Admin
 * Users management page.
 */
export function useUsers(params = {}) {
    return useQuery({
        queryKey: ["users", params],
        queryFn: () => getUsers(params),
    });
}

export function useUpdateUserRole() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ userId, role }) => updateUserRole(userId, role),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["users"] });
        },
    });
}

export function useDeactivateUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (userId) => deactivateUser(userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["users"] });
        },
    });
}

export function useReactivateUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (userId) => reactivateUser(userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["users"] });
        },
    });
}