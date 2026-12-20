import { useNavigate, useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import IncidentFilterBar from "../features/incidents/components/IncidentFilterBar";
import IncidentTable from "../features/incidents/components/IncidentTable";
import Pagination from "../components/ui/Pagination";
import { useIncidents } from "../features/incidents/hooks/useIncidents";
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from "../features/incidents/constants";
import { useAuth } from "../contexts/authContext";

const PAGE_SIZE = 10;
const INCIDENT_CREATE_ROLES = ["admin", "manager", "engineer"];

// Maps a raw backend incident document to the shape IncidentTable expects
const formatIncidentForTable = (incident) => ({
    id: incident._id,
    title: incident.title,
    status: incident.status,
    priority: incident.priority,
    assignee: incident.assignee
        ? `${incident.assignee.firstName} ${incident.assignee.lastName}`
        : null,
    team: incident.team?.name ?? "—",
    updatedAt: new Date(incident.updatedAt).toLocaleDateString(),
});

function IncidentsPage() {
    const navigate = useNavigate();
    const { user } = useAuth();

    // Filters/pagination live in the URL, per Frontend Architecture §6 -
    // makes the current view bookmarkable/shareable and survives refresh
    const [searchParams, setSearchParams] = useSearchParams();

    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const priority = searchParams.get("priority") || "";
    const page = parseInt(searchParams.get("page"), 10) || 1;

    const updateParam = (key, value) => {
        const next = new URLSearchParams(searchParams);
        if (value) {
            next.set(key, value);
        } else {
            next.delete(key);
        }
        next.set("page", "1"); // reset to first page whenever a filter changes
        setSearchParams(next);
    };

    const handlePageChange = (newPage) => {
        const next = new URLSearchParams(searchParams);
        next.set("page", String(newPage));
        setSearchParams(next);
    };

    const { data, isLoading, isError } = useIncidents({
        status: status || undefined,
        priority: priority || undefined,
        search: search.trim() || undefined,
        page,
        limit: PAGE_SIZE,
    });

    const incidents = data?.incidents ?? [];
    const canCreateIncident = INCIDENT_CREATE_ROLES.includes(user?.role);

    return (
        <div className="flex flex-col h-full">
            <PageHeader
                title="Incidents"
                subtitle="Track, prioritize, and resolve incidents across your organization."
                actions={canCreateIncident && (
                    <button
                        type="button"
                        onClick={() => navigate("/incidents/new")}
                        className={[
                            "inline-flex items-center gap-1.5 h-8 rounded-[4px] px-3.5",
                            "text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700",
                            "transition-colors duration-150",
                            "outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900",
                        ].join(" ")}
                    >
                        <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
                        New Incident
                    </button>
                )}
            />

            <div className="flex-1 overflow-y-auto">
                <div className="border-b border-neutral-100 dark:border-neutral-800">
                    <IncidentFilterBar
                        search={search}
                        onSearchChange={(value) => updateParam("search", value)}
                        status={status}
                        onStatusChange={(value) => updateParam("status", value)}
                        priority={priority}
                        onPriorityChange={(value) => updateParam("priority", value)}
                        statusOptions={STATUS_OPTIONS}
                        priorityOptions={PRIORITY_OPTIONS}
                    />
                </div>

                {isError && (
                    <div className="mx-6 mt-4 rounded-md border border-red-800 bg-red-950/30 px-4 py-3 text-sm text-red-400">
                        Couldn't load incidents. Please try again.
                    </div>
                )}

                <IncidentTable
                    incidents={isLoading ? [] : incidents.map(formatIncidentForTable)}
                    onRowClick={(incident) => navigate(`/incidents/${incident.id}`)}
                />

                {!isLoading && data?.total > 0 && (
                    <Pagination
                        currentPage={page}
                        totalPages={data.totalPages}
                        onPageChange={handlePageChange}
                        totalItems={data.total}
                        pageSize={PAGE_SIZE}
                    />
                )}
            </div>
        </div>
    );
}

export default IncidentsPage;