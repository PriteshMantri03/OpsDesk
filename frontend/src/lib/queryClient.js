import { QueryClient } from "@tanstack/react-query";

/**
 * queryClient
 *
 * Centralized TanStack Query client configuration. This is the single
 * source of truth for caching/retry/staleness behavior across the app -
 * individual feature hooks (useIncidents, useTeams, etc.) will rely on
 * these defaults rather than each redefining their own.
 */

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            // Data is considered fresh for 30s before a background refetch
            // is triggered on refocus/remount - balances freshness with
            // avoiding excessive refetching on an enterprise dashboard
            // where data doesn't change every second.
            staleTime: 30 * 1000,

            // Retry failed queries once - avoids hammering the backend on
            // a genuine outage, but tolerates a single transient network blip.
            retry: 1,

            // Don't refetch automatically just because the browser tab
            // regained focus - avoids surprising loading flickers when a
            // user tabs back into the app on an internal tool.
            refetchOnWindowFocus: false,
        },
        mutations: {
            // Mutations (create/update/delete) should not silently retry -
            // retrying a POST/DELETE automatically could cause duplicate
            // side effects (e.g. creating the same incident twice).
            retry: 0,
        },
    },
});