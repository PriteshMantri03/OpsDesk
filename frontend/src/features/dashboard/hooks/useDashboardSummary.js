import { useQuery } from "@tanstack/react-query";
import { getIncidents } from "../../incidents/api/incidentApi";
import { useAuth } from "../../../contexts/authContext";

export function useDashboardSummary() {
    const { user } = useAuth();

    const openQuery = useQuery({
        queryKey: ["incidents", { status: "open" }],
        // limit: 1 - we only need `total` from this response, not the
        // actual incident documents, so avoid over-fetching
        queryFn: () => getIncidents({ status: "open", limit: 1 }),
    });

    const criticalOpenQuery = useQuery({
        queryKey: ["incidents", { status: "open", priority: "critical" }],
        queryFn: () => getIncidents({ status: "open", priority: "critical", limit: 1 }),
    });

    const assignedToMeQuery = useQuery({
        queryKey: ["incidents", { assignee: user?.id }],
        queryFn: () => getIncidents({ assignee: user.id, limit: 10 }),
        enabled: !!user?.id,
    });

    return {
        openCount: openQuery.data?.total ?? null,
        criticalOpenCount: criticalOpenQuery.data?.total ?? null,
        assignedIncidents: assignedToMeQuery.data?.incidents ?? [],
        isLoading:
            openQuery.isLoading || criticalOpenQuery.isLoading || assignedToMeQuery.isLoading,
        isError: openQuery.isError || criticalOpenQuery.isError || assignedToMeQuery.isError,
    };
}