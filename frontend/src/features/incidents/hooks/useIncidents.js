import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getIncidents } from "../api/incidentApi";

/**
 * useIncidents
 *
 * Fetches the incident list based on filter/pagination params. Params
 * are expected to come from URL search params (owned by the page/
 * component), so filters stay bookmarkable/shareable per Frontend
 * Architecture §6 - this hook itself has no opinion on where params
 * come from, it just fetches based on whatever it's given.
 *
 * @param {Object} params - { status, priority, assignee, page, limit }
 */
export function useIncidents(params = {}) {
    return useQuery({
        queryKey: ["incidents", params],
        queryFn: () => getIncidents(params),
        placeholderData: keepPreviousData, // avoid a loading flash when paginating/filtering
    });
}