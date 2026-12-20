import { useState } from "react";
import { Users } from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import EmptyState from "../components/shared/EmptyState";
import Badge from "../components/ui/Badge";
import Select from "../components/ui/Select";
import { useAuth } from "../contexts/authContext";
import {
    useUsers,
    useUpdateUserRole,
    useDeactivateUser,
    useReactivateUser,
} from "../features/users/hooks/useUsers";

const ROLE_OPTIONS = [
    { value: "admin", label: "Admin" },
    { value: "manager", label: "Manager" },
    { value: "engineer", label: "Engineer" },
    { value: "viewer", label: "Viewer" },
];

function UsersPage() {
    const { user: currentUser } = useAuth();
    const { data, isLoading, isError } = useUsers();
    const updateRoleMutation = useUpdateUserRole();
    const deactivateMutation = useDeactivateUser();
    const reactivateMutation = useReactivateUser();

    const [actionError, setActionError] = useState("");
    const [pendingUserId, setPendingUserId] = useState(null);

    const users = data?.users ?? [];

    const handleRoleChange = async (userId, newRole) => {
        setActionError("");
        setPendingUserId(userId);
        try {
            await updateRoleMutation.mutateAsync({ userId, role: newRole });
        } catch (err) {
            setActionError(
                err.response?.data?.message || "Failed to update user role."
            );
        } finally {
            setPendingUserId(null);
        }
    };

    const handleToggleActive = async (targetUser) => {
        setActionError("");
        setPendingUserId(targetUser._id);
        try {
            if (targetUser.isActive) {
                await deactivateMutation.mutateAsync(targetUser._id);
            } else {
                await reactivateMutation.mutateAsync(targetUser._id);
            }
        } catch (err) {
            setActionError(
                err.response?.data?.message || "Failed to update user status."
            );
        } finally {
            setPendingUserId(null);
        }
    };

    return (
        <div className="flex flex-col h-full">
            <PageHeader
                title="Users"
                subtitle="Manage organization members, roles, and account status."
            />

            <div className="flex-1 overflow-y-auto">
                {actionError && (
                    <div
                        role="alert"
                        className="mx-6 mt-4 rounded-md border border-red-800 bg-red-950/30 px-4 py-3 text-sm text-red-400"
                    >
                        {actionError}
                    </div>
                )}

                {isError && (
                    <div className="mx-6 mt-4 rounded-md border border-red-800 bg-red-950/30 px-4 py-3 text-sm text-red-400">
                        Couldn't load users. Please try again.
                    </div>
                )}

                {isLoading ? (
                    <div className="px-6 py-10 text-center text-sm text-neutral-500">
                        Loading users…
                    </div>
                ) : users.length === 0 ? (
                    <EmptyState
                        icon={Users}
                        title="No users found"
                        description="Registered users will appear here."
                    />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-neutral-25 dark:bg-neutral-900 border-b border-neutral-100 dark:border-neutral-800">
                                    <th className="text-left font-medium text-neutral-500 dark:text-neutral-400 text-xs uppercase tracking-wide px-5 py-2.5">
                                        Name
                                    </th>
                                    <th className="text-left font-medium text-neutral-500 dark:text-neutral-400 text-xs uppercase tracking-wide px-3 py-2.5">
                                        Email
                                    </th>
                                    <th className="text-left font-medium text-neutral-500 dark:text-neutral-400 text-xs uppercase tracking-wide px-3 py-2.5">
                                        Role
                                    </th>
                                    <th className="text-left font-medium text-neutral-500 dark:text-neutral-400 text-xs uppercase tracking-wide px-3 py-2.5">
                                        Status
                                    </th>
                                    <th className="text-right font-medium text-neutral-500 dark:text-neutral-400 text-xs uppercase tracking-wide px-5 py-2.5">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((u) => {
                                    const isSelf = u._id === currentUser?.id;
                                    const isRowBusy = pendingUserId === u._id;

                                    return (
                                        <tr
                                            key={u._id}
                                            className="h-12 border-b border-neutral-100 dark:border-neutral-800 last:border-b-0 hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors duration-150"
                                        >
                                            <td className="px-5 py-2 text-neutral-800 dark:text-neutral-100 whitespace-nowrap font-medium">
                                                {u.firstName} {u.lastName}
                                                {isSelf && (
                                                    <span className="ml-2 text-xs font-normal text-neutral-400">
                                                        (You)
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-3 py-2 text-neutral-600 dark:text-neutral-300 whitespace-nowrap">
                                                {u.email}
                                            </td>
                                            <td className="px-3 py-2 whitespace-nowrap">
                                                {isSelf ? (
                                                    <Badge color="indigo">{u.role}</Badge>
                                                ) : (
                                                    <Select
                                                        value={u.role}
                                                        onChange={(nextRole) =>
                                                            handleRoleChange(u._id, nextRole)
                                                        }
                                                        options={ROLE_OPTIONS}
                                                        className={
                                                            isRowBusy
                                                                ? "opacity-60 pointer-events-none"
                                                                : ""
                                                        }
                                                    />
                                                )}
                                            </td>
                                            <td className="px-3 py-2 whitespace-nowrap">
                                                <Badge
                                                    dot
                                                    color={u.isActive ? "green" : "neutral"}
                                                >
                                                    {u.isActive ? "Active" : "Inactive"}
                                                </Badge>
                                            </td>
                                            <td className="px-5 py-2 text-right whitespace-nowrap">
                                                {!isSelf && (
                                                    <button
                                                        type="button"
                                                        disabled={isRowBusy}
                                                        onClick={() => handleToggleActive(u)}
                                                        className={[
                                                            "inline-flex items-center h-7 rounded-[4px] px-2.5 text-xs font-medium",
                                                            "border transition-colors duration-150",
                                                            "disabled:opacity-50 disabled:cursor-not-allowed",
                                                            u.isActive
                                                                ? "border-red-800/60 text-red-400 hover:bg-red-950/40"
                                                                : "border-neutral-700 text-neutral-200 hover:bg-neutral-800",
                                                        ].join(" ")}
                                                    >
                                                        {u.isActive ? "Deactivate" : "Reactivate"}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default UsersPage;
