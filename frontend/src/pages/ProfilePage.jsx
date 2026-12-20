import { User } from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import EmptyState from "../components/shared/EmptyState";

function ProfilePage() {
    return (
        <div className="flex flex-col h-full">
            <PageHeader
                title="Profile"
                subtitle="Manage your personal information and account preferences."
            />

            <div className="flex-1 overflow-y-auto">
                <EmptyState
                    icon={User}
                    title="No profile data to show yet"
                    description="Your profile details will appear here once it's connected."
                />
            </div>
        </div>
    );
}

export default ProfilePage;