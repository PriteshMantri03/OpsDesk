import { Settings } from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import EmptyState from "../components/shared/EmptyState";

function SettingsPage() {
    return (
        <div className="flex flex-col h-full">
            <PageHeader
                title="Settings"
                subtitle="Configure SLA policies, teams, and integrations for your organization."
            />

            <div className="flex-1 overflow-y-auto">
                <EmptyState
                    icon={Settings}
                    title="No settings to show yet"
                    description="Configuration options will appear here once it's connected."
                />
            </div>
        </div>
    );
}

export default SettingsPage;