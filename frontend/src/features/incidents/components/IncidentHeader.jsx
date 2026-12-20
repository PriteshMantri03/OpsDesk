import { ArrowLeft, Pencil } from "lucide-react";
import IncidentStatusBadge from "./IncidentStatusBadge";
import IncidentPriorityBadge from "./IncidentPriorityBadge";
import Select from "../../../components/ui/Select";
import { STATUS_OPTIONS } from "../constants";

/**
 * IncidentHeader
 *
 * Header block for the Incident Details page. Status is now inline-
 * editable (per Design System §8's inline editing rule) via a Select,
 * but only rendered as editable for roles permitted to change status
 * (admin/manager/engineer, per backend RBAC) - other roles (viewer)
 * see the same status as a plain badge instead, consistent with
 * "remove inaccessible options rather than disabling them."
 *
 * Props:
 * - id, title, status, priority (as before)
 * - onBack: function (optional)
 * - canChangeStatus: boolean - whether to render the editable dropdown
 * - onStatusChange: function(newStatus) - called when status is changed
 * - isUpdatingStatus: boolean - disables the dropdown while a change is in flight
 */
function IncidentHeader({
    id,
    title,
    status,
    priority,
    onBack,
    canChangeStatus = false,
    onStatusChange,
    isUpdatingStatus = false,
    canEdit = false,
    isEditing = false,
    onEditClick,
}) {
    return (
        <div className="px-6 py-5 border-b border-neutral-100 dark:border-neutral-800">
            <button
                type="button"
                onClick={onBack}
                className={[
                    "inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-800",
                    "dark:text-neutral-400 dark:hover:text-neutral-50",
                    "mb-3 transition-colors duration-150",
                    "outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-[4px]",
                ].join(" ")}
            >
                <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
                Back to Incidents
            </button>

            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
                            {id}
                        </span>
                    </div>

                    <h1 className="text-xl font-semibold text-neutral-800 dark:text-neutral-50 truncate mb-2">
                        {title}
                    </h1>

                    <div className="flex items-center gap-3">
                        {canChangeStatus ? (
                            <Select
                                value={status}
                                onChange={onStatusChange}
                                options={STATUS_OPTIONS}
                                className={isUpdatingStatus ? "opacity-60 pointer-events-none" : ""}
                            />
                        ) : (
                            <IncidentStatusBadge status={status} />
                        )}
                        <IncidentPriorityBadge priority={priority} />
                    </div>
                </div>

                {canEdit && !isEditing && (
                    <button
                        type="button"
                        onClick={onEditClick}
                        className={[
                            "inline-flex items-center gap-1.5 h-8 rounded-[4px] px-3 shrink-0",
                            "text-sm font-medium text-neutral-700 dark:text-neutral-200",
                            "border border-neutral-200 dark:border-neutral-700",
                            "bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800",
                            "transition-colors duration-150",
                            "outline-none focus-visible:ring-2 focus-visible:ring-indigo-600",
                        ].join(" ")}
                    >
                        <Pencil size={14} strokeWidth={1.5} aria-hidden="true" />
                        Edit
                    </button>
                )}
            </div>
        </div>
    );
}

export default IncidentHeader;