import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import IncidentHeader from "../features/incidents/components/IncidentHeader";
import IncidentMetaCard from "../features/incidents/components/IncidentMetaCard";
import IncidentTimeline from "../features/incidents/components/IncidentTimeline";
import CommentsSection from "../features/incidents/components/CommentsSection";
import EditIncidentForm from "../features/incidents/components/EditIncidentForm";
import { useIncidentDetails } from "../features/incidents/hooks/useIncidentDetails";
import { useUsers } from "../features/users/hooks/useUsers";
import { useAuth } from "../contexts/authContext";

// Roles permitted per backend RBAC (incidentRoutes.js)
const STATUS_CHANGE_ROLES = ["admin", "manager", "engineer"];
const ASSIGN_ROLES = ["admin", "manager"];

function IncidentDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [editError, setEditError] = useState("");

    const {
        incident,
        comments,
        isLoading,
        isError,
        addComment,
        isAddingComment,
        updateStatus,
        isUpdatingStatus,
        assignTo,
        isAssigning,
        updateDetails,
        isUpdatingDetails,
    } = useIncidentDetails(id);

    // Only fetch the user list if this user can actually assign - no point
    // fetching data for a control that won't be rendered
    const canAssign = ASSIGN_ROLES.includes(user?.role);
    const { data: usersData } = useUsers({ isActive: true });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <p className="text-sm text-neutral-500">Loading incident…</p>
            </div>
        );
    }

    if (isError || !incident) {
        return (
            <div className="flex items-center justify-center h-full">
                <p className="text-sm text-neutral-500">
                    Incident not found or you don't have access.
                </p>
            </div>
        );
    }

    const canChangeStatus = STATUS_CHANGE_ROLES.includes(user?.role);

    const handleEditSubmit = async (payload) => {
        setEditError("");
        try {
            await updateDetails(payload);
            setIsEditing(false);
        } catch (err) {
            setEditError(
                err.response?.data?.message || "Failed to update incident. Please try again."
            );
        }
    };

    const assigneeOptions = (usersData?.users ?? []).map((u) => ({
        value: u._id,
        label: `${u.firstName} ${u.lastName}`,
    }));

    return (
        <div className="flex flex-col h-full">
            <IncidentHeader
                id={incident._id}
                title={incident.title}
                status={incident.status}
                priority={incident.priority}
                onBack={() => navigate("/incidents")}
                canChangeStatus={canChangeStatus}
                onStatusChange={updateStatus}
                isUpdatingStatus={isUpdatingStatus}
                canEdit={canChangeStatus}
                isEditing={isEditing}
                onEditClick={() => {
                    setEditError("");
                    setIsEditing(true);
                }}
            />

            <div className="flex-1 overflow-y-auto px-6 py-6">
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                    {/* Main column */}
                    <div className="xl:col-span-2 flex flex-col gap-6">
                        {isEditing ? (
                            <EditIncidentForm
                                incident={incident}
                                onCancel={() => {
                                    setEditError("");
                                    setIsEditing(false);
                                }}
                                onSubmit={handleEditSubmit}
                                isSubmitting={isUpdatingDetails}
                                errorMessage={editError}
                            />
                        ) : (
                            <div className="rounded-md border border-neutral-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-5 py-4">
                                <h2 className="text-sm font-semibold text-neutral-800 dark:text-neutral-50 mb-2">
                                    Description
                                </h2>
                                <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                                    {incident.description}
                                </p>

                                {(incident.category || incident.tags?.length > 0) && (
                                    <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap items-center gap-2">
                                        {incident.category && (
                                            <span className="inline-flex items-center h-6 rounded-[4px] px-2 bg-neutral-100 dark:bg-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-300 capitalize">
                                                {incident.category.replace("_", " ")}
                                            </span>
                                        )}
                                        {incident.tags?.map((tag) => (
                                            <span
                                                key={tag}
                                                className="inline-flex items-center h-6 rounded-[4px] px-2 bg-neutral-100 dark:bg-neutral-800 text-xs text-neutral-600 dark:text-neutral-400"
                                            >
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        <IncidentTimeline
                            items={[]}
                            emptyLabel="Activity timeline is not available yet"
                        />

                        <CommentsSection
                            comments={comments}
                            onSubmit={addComment}
                            isSubmitting={isAddingComment}
                        />
                    </div>

                    {/* Side column */}
                    <div className="xl:col-span-1">
                        <IncidentMetaCard
                            reporter={
                                incident.reporter
                                    ? `${incident.reporter.firstName} ${incident.reporter.lastName}`
                                    : "Unknown"
                            }
                            assignee={
                                incident.assignee
                                    ? `${incident.assignee.firstName} ${incident.assignee.lastName}`
                                    : null
                            }
                            team={incident.team?.name ?? "—"}
                            createdAt={new Date(incident.createdAt).toLocaleString()}
                            updatedAt={new Date(incident.updatedAt).toLocaleString()}
                            canAssign={canAssign}
                            assigneeOptions={assigneeOptions}
                            selectedAssigneeId={incident.assignee?._id ?? ""}
                            onAssigneeChange={assignTo}
                            isAssigning={isAssigning}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default IncidentDetailsPage;