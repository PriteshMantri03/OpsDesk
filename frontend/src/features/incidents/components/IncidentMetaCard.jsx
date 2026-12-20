import Select from "../../../components/ui/Select";

/**
 * IncidentMetaCard
 *
 * Metadata panel for the Incident Details page. Assignee is now
 * inline-editable via a Select, but only for roles permitted to assign
 * (admin/manager, per backend RBAC) - other roles see the assignee as
 * plain text, consistent with the same pattern used for Status in
 * IncidentHeader.
 *
 * Props:
 * - reporter, team, createdAt, updatedAt (as before)
 * - assignee: string | null - current assignee's display name
 * - canAssign: boolean - whether to render the editable dropdown
 * - assigneeOptions: Array<{ value, label }> - real users, fetched by the page
 * - selectedAssigneeId: string - the currently selected assignee's ID (for the Select's value)
 * - onAssigneeChange: function(userId) - called when a new assignee is selected
 * - isAssigning: boolean - disables the dropdown while a change is in flight
 */
function MetaRow({ label, value }) {
    return (
        <div className="flex items-center justify-between gap-3 py-2.5 border-b border-neutral-100 dark:border-neutral-800 last:border-b-0">
            <span className="text-xs text-neutral-500 dark:text-neutral-400">{label}</span>
            <span className="text-sm text-neutral-700 dark:text-neutral-200 text-right truncate">
                {value}
            </span>
        </div>
    );
}

function IncidentMetaCard({
    reporter,
    assignee,
    team,
    createdAt,
    updatedAt,
    canAssign = false,
    assigneeOptions = [],
    selectedAssigneeId = "",
    onAssigneeChange,
    isAssigning = false,
}) {
    return (
        <div className="rounded-md border border-neutral-100 dark:border-neutral-800 bg-white dark:bg-neutral-900">
            <div className="px-4 py-3 border-b border-neutral-100 dark:border-neutral-800">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                    Details
                </h2>
            </div>

            <div className="px-4">
                <MetaRow label="Reporter" value={reporter} />

                {canAssign ? (
                    <div className="flex items-center justify-between gap-3 py-2.5 border-b border-neutral-100 dark:border-neutral-800">
                        <span className="text-xs text-neutral-500 dark:text-neutral-400 shrink-0">
                            Assignee
                        </span>
                        <Select
                            value={selectedAssigneeId}
                            onChange={onAssigneeChange}
                            options={assigneeOptions}
                            placeholder="Unassigned"
                            className={isAssigning ? "opacity-60 pointer-events-none" : ""}
                        />
                    </div>
                ) : (
                    <MetaRow
                        label="Assignee"
                        value={
                            assignee ?? (
                                <span className="text-neutral-400 dark:text-neutral-500">Unassigned</span>
                            )
                        }
                    />
                )}

                <MetaRow label="Team" value={team} />
                <MetaRow label="Created" value={createdAt} />
                <MetaRow label="Updated" value={updatedAt} />
            </div>
        </div>
    );
}

export default IncidentMetaCard;