import { useState } from "react";
import { Layers, Plus, Pencil, Trash2, UserPlus, X } from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import EmptyState from "../components/shared/EmptyState";
import Select from "../components/ui/Select";
import {
    useTeams,
    useCreateTeam,
    useUpdateTeam,
    useDeleteTeam,
    useAddTeamMember,
    useRemoveTeamMember,
} from "../features/teams/hooks/useTeams";
import { useUsers } from "../features/users/hooks/useUsers";

function TeamForm({ initialTeam = null, userOptions = [], onCancel, onSubmit, isSubmitting, error }) {
    const [name, setName] = useState(initialTeam?.name ?? "");
    const [description, setDescription] = useState(initialTeam?.description ?? "");
    const [lead, setLead] = useState(initialTeam?.lead?._id ?? "");
    const [validationError, setValidationError] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        setValidationError("");
        const trimmedName = name.trim();
        if (!trimmedName) {
            setValidationError("Team name is required.");
            return;
        }
        onSubmit({
            name: trimmedName,
            description: description.trim(),
            lead: lead || null,
        });
    };

    const displayError = validationError || error;

    const inputClassName = [
        "h-8 rounded-[4px] px-2.5 text-sm",
        "border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900",
        "text-neutral-800 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500",
        "outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-600/15",
        "transition-colors duration-150",
    ].join(" ");

    return (
        <form
            onSubmit={handleSubmit}
            className="rounded-md border border-neutral-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-5 py-4 flex flex-col gap-4"
        >
            <h2 className="text-sm font-semibold text-neutral-800 dark:text-neutral-50">
                {initialTeam ? `Edit Team: ${initialTeam.name}` : "Create Team"}
            </h2>

            {displayError && (
                <div
                    role="alert"
                    className="rounded-md border border-red-800 bg-red-950/30 px-3 py-2 text-sm text-red-400"
                >
                    {displayError}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="team-name" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                        Team Name <span className="text-red-500">*</span>
                    </label>
                    <input
                        id="team-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Platform"
                        disabled={isSubmitting}
                        required
                        className={inputClassName}
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                        Team Lead <span className="text-neutral-400 font-normal">(optional)</span>
                    </label>
                    <Select
                        value={lead}
                        onChange={setLead}
                        options={userOptions}
                        placeholder="No lead assigned"
                        allowClear
                        className="w-full"
                    />
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <label htmlFor="team-description" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                    Description <span className="text-neutral-400 font-normal">(optional)</span>
                </label>
                <input
                    id="team-description"
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Short summary of what this team owns"
                    disabled={isSubmitting}
                    className={inputClassName}
                />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className="h-8 rounded-[4px] px-3.5 text-sm font-medium text-neutral-700 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 disabled:opacity-60 transition-colors duration-150"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="h-8 rounded-[4px] px-4 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 transition-colors duration-150"
                >
                    {isSubmitting ? "Saving…" : initialTeam ? "Save Changes" : "Create Team"}
                </button>
            </div>
        </form>
    );
}

function TeamsPage() {
    const { data: teamsData, isLoading, isError } = useTeams();
    const { data: usersData } = useUsers({ isActive: true });

    const createTeamMutation = useCreateTeam();
    const updateTeamMutation = useUpdateTeam();
    const deleteTeamMutation = useDeleteTeam();
    const addMemberMutation = useAddTeamMember();
    const removeMemberMutation = useRemoveTeamMember();

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [editingTeam, setEditingTeam] = useState(null);
    const [formError, setFormError] = useState("");
    const [actionError, setActionError] = useState("");
    const [selectedMemberByTeam, setSelectedMemberByTeam] = useState({});

    const teams = teamsData?.teams ?? [];
    const activeUsers = usersData?.users ?? [];
    const userOptions = activeUsers.map((u) => ({
        value: u._id,
        label: `${u.firstName} ${u.lastName}`,
    }));

    const handleCreateSubmit = async (payload) => {
        setFormError("");
        try {
            await createTeamMutation.mutateAsync(payload);
            setShowCreateForm(false);
        } catch (err) {
            setFormError(err.response?.data?.message || "Failed to create team.");
        }
    };

    const handleEditSubmit = async (payload) => {
        if (!editingTeam) return;
        setFormError("");
        try {
            await updateTeamMutation.mutateAsync({ teamId: editingTeam._id, payload });
            setEditingTeam(null);
        } catch (err) {
            setFormError(err.response?.data?.message || "Failed to update team.");
        }
    };

    const handleDeleteTeam = async (team) => {
        setActionError("");
        try {
            await deleteTeamMutation.mutateAsync(team._id);
        } catch (err) {
            setActionError(err.response?.data?.message || "Failed to delete team.");
        }
    };

    const handleAddMember = async (teamId) => {
        const userId = selectedMemberByTeam[teamId];
        if (!userId) return;
        setActionError("");
        try {
            await addMemberMutation.mutateAsync({ teamId, userId });
            setSelectedMemberByTeam((prev) => ({ ...prev, [teamId]: "" }));
        } catch (err) {
            setActionError(err.response?.data?.message || "Failed to add team member.");
        }
    };

    const handleRemoveMember = async (teamId, userId) => {
        setActionError("");
        try {
            await removeMemberMutation.mutateAsync({ teamId, userId });
        } catch (err) {
            setActionError(err.response?.data?.message || "Failed to remove team member.");
        }
    };

    return (
        <div className="flex flex-col h-full">
            <PageHeader
                title="Teams"
                subtitle="Create teams, assign leads, and manage team membership."
                actions={
                    !showCreateForm && !editingTeam && (
                        <button
                            type="button"
                            onClick={() => {
                                setFormError("");
                                setShowCreateForm(true);
                            }}
                            className="inline-flex items-center gap-1.5 h-8 rounded-[4px] px-3.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-colors duration-150"
                        >
                            <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
                            New Team
                        </button>
                    )
                }
            />

            <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-5">
                {actionError && (
                    <div
                        role="alert"
                        className="rounded-md border border-red-800 bg-red-950/30 px-4 py-3 text-sm text-red-400"
                    >
                        {actionError}
                    </div>
                )}

                {isError && (
                    <div className="rounded-md border border-red-800 bg-red-950/30 px-4 py-3 text-sm text-red-400">
                        Couldn't load teams. Please try again.
                    </div>
                )}

                {showCreateForm && (
                    <TeamForm
                        userOptions={userOptions}
                        onCancel={() => {
                            setFormError("");
                            setShowCreateForm(false);
                        }}
                        onSubmit={handleCreateSubmit}
                        isSubmitting={createTeamMutation.isPending}
                        error={formError}
                    />
                )}

                {editingTeam && (
                    <TeamForm
                        key={editingTeam._id}
                        initialTeam={editingTeam}
                        userOptions={userOptions}
                        onCancel={() => {
                            setFormError("");
                            setEditingTeam(null);
                        }}
                        onSubmit={handleEditSubmit}
                        isSubmitting={updateTeamMutation.isPending}
                        error={formError}
                    />
                )}

                {isLoading ? (
                    <div className="py-10 text-center text-sm text-neutral-500">
                        Loading teams…
                    </div>
                ) : teams.length === 0 ? (
                    <EmptyState
                        icon={Layers}
                        title="No teams yet"
                        description="Create your first team to organize incident ownership."
                    />
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {teams.map((team) => {
                            const memberIds = new Set(
                                (team.members ?? []).map((m) => m._id)
                            );
                            const availableUsers = userOptions.filter(
                                (opt) => !memberIds.has(opt.value)
                            );
                            const selectedMemberId = selectedMemberByTeam[team._id] ?? "";

                            return (
                                <div
                                    key={team._id}
                                    className="rounded-md border border-neutral-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 flex flex-col gap-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <h3 className="text-base font-semibold text-neutral-800 dark:text-neutral-50 truncate">
                                                {team.name}
                                            </h3>
                                            <p className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">
                                                {team.description || "No description"}
                                            </p>
                                            <p className="mt-1.5 text-xs text-neutral-400 dark:text-neutral-500">
                                                Lead:{" "}
                                                <span className="text-neutral-700 dark:text-neutral-300">
                                                    {team.lead
                                                        ? `${team.lead.firstName} ${team.lead.lastName}`
                                                        : "Unassigned"}
                                                </span>
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setFormError("");
                                                    setShowCreateForm(false);
                                                    setEditingTeam(team);
                                                }}
                                                aria-label={`Edit ${team.name}`}
                                                className="inline-flex items-center justify-center h-7 w-7 rounded-[4px] border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors duration-150"
                                            >
                                                <Pencil size={13} strokeWidth={1.5} aria-hidden="true" />
                                            </button>
                                            <button
                                                type="button"
                                                disabled={deleteTeamMutation.isPending}
                                                onClick={() => handleDeleteTeam(team)}
                                                aria-label={`Delete ${team.name}`}
                                                className="inline-flex items-center justify-center h-7 w-7 rounded-[4px] border border-red-800/60 text-red-400 hover:bg-red-950/40 disabled:opacity-50 transition-colors duration-150"
                                            >
                                                <Trash2 size={13} strokeWidth={1.5} aria-hidden="true" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex flex-col gap-3">
                                        <span className="text-xs font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                                            Members ({team.members?.length ?? 0})
                                        </span>

                                        {team.members?.length > 0 ? (
                                            <div className="flex flex-wrap gap-1.5">
                                                {team.members.map((member) => (
                                                    <span
                                                        key={member._id}
                                                        className="inline-flex items-center gap-1.5 h-6 rounded-[4px] px-2 bg-neutral-100 dark:bg-neutral-800 text-xs text-neutral-700 dark:text-neutral-300"
                                                    >
                                                        {member.firstName} {member.lastName}
                                                        <button
                                                            type="button"
                                                            disabled={removeMemberMutation.isPending}
                                                            onClick={() =>
                                                                handleRemoveMember(
                                                                    team._id,
                                                                    member._id
                                                                )
                                                            }
                                                            aria-label={`Remove ${member.firstName} ${member.lastName}`}
                                                            className="text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-100 transition-colors duration-150"
                                                        >
                                                            <X size={11} strokeWidth={1.5} aria-hidden="true" />
                                                        </button>
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-xs text-neutral-400 dark:text-neutral-500">
                                                No members in this team yet.
                                            </p>
                                        )}

                                        {availableUsers.length > 0 && (
                                            <div className="flex items-center gap-2">
                                                <Select
                                                    value={selectedMemberId}
                                                    onChange={(val) =>
                                                        setSelectedMemberByTeam((prev) => ({
                                                            ...prev,
                                                            [team._id]: val,
                                                        }))
                                                    }
                                                    options={availableUsers}
                                                    placeholder="Add member…"
                                                    className="flex-1"
                                                />
                                                <button
                                                    type="button"
                                                    disabled={
                                                        !selectedMemberId ||
                                                        addMemberMutation.isPending
                                                    }
                                                    onClick={() => handleAddMember(team._id)}
                                                    className="inline-flex items-center gap-1 h-8 rounded-[4px] px-3 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
                                                >
                                                    <UserPlus size={13} strokeWidth={1.5} aria-hidden="true" />
                                                    Add
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default TeamsPage;
