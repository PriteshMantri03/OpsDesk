import { useNavigate } from "react-router-dom";
import { AlertCircle, Flame } from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import KpiCard from "../features/dashboard/components/KpiCard";
import IncidentListWidget from "../features/dashboard/components/IncidentListWidget";
import ActivityFeed from "../features/dashboard/components/ActivityFeed";

import { useDashboardSummary } from "../features/dashboard/hooks/useDashboardSummary";

// Helper to format a raw incident document (as returned by the backend)
// into the shape IncidentListWidget expects. Kept local to this page
// since it's a simple display transform, not shared business logic.
const formatIncidentForWidget = (incident) => ({
    id: incident._id,
    title: incident.title,
    priority: incident.priority,
    age: new Date(incident.createdAt).toLocaleDateString(),
});

function DashboardPage() {
    const navigate = useNavigate();
    const { openCount, criticalOpenCount, assignedIncidents, isLoading, isError } =
        useDashboardSummary();

    return (
        <div className="flex flex-col h-full">
            <PageHeader
                title="Dashboard"
                subtitle="An overview of what needs your attention."
            />

            <div className="flex-1 overflow-y-auto px-6 py-6">
                {isError && (
                    <div className="mb-6 rounded-md border border-red-800 bg-red-950/30 px-4 py-3 text-sm text-red-400">
                        Couldn't load dashboard data. Please try refreshing the page.
                    </div>
                )}

                {/* KPI strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                    <KpiCard
                        label="Open Incidents"
                        value={isLoading ? "—" : openCount ?? "—"}
                        icon={AlertCircle}
                    />
                    <KpiCard
                        label="Critical Open"
                        value={isLoading ? "—" : criticalOpenCount ?? "—"}
                        icon={Flame}
                        tone="critical"
                    />
                    <KpiCard
                        label="Avg. Time to Acknowledge"
                        value="—"
                        helperText="Coming soon"
                    />
                    <KpiCard
                        label="SLA Compliance"
                        value="—"
                        helperText="Coming soon"
                    />
                </div>

                {/* Priority widget + activity feed */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                    <div className="xl:col-span-2">
                        <IncidentListWidget
                            title="Assigned to Me"
                            items={
                                isLoading
                                    ? []
                                    : assignedIncidents.map(formatIncidentForWidget)
                            }
                            emptyLabel={
                                isLoading ? "Loading…" : "Nothing assigned to you right now"
                            }
                            onItemClick={(item) => navigate(`/incidents/${item.id}`)}
                        />
                    </div>

                    <div className="xl:col-span-1">
                        <ActivityFeed
                            items={[]}
                            emptyLabel="Activity feed coming soon"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DashboardPage;