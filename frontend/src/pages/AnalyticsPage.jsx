import { BarChart3 } from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import EmptyState from "../components/shared/EmptyState";

function AnalyticsPage() {
    return (
        <div className="flex flex-col h-full">
            <PageHeader
                title="Analytics"
                subtitle="Insights into incident volume, resolution time, and SLA compliance."
            />

            <div className="flex-1 overflow-y-auto">
                <EmptyState
                    icon={BarChart3}
                    title="No analytics to show yet"
                    description="Charts and metrics will appear here once it's connected."
                />
            </div>
        </div>
    );
}

export default AnalyticsPage;