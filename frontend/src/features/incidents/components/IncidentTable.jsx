import { Inbox } from "lucide-react";
import IncidentStatusBadge from "./IncidentStatusBadge";
import IncidentPriorityBadge from "./IncidentPriorityBadge";
import EmptyState from "../../../components/shared/EmptyState";

function IncidentTable({ incidents = [], onRowClick }) {
  if (incidents.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        title="No incidents match your filters"
        description="Try adjusting or clearing your filters to see more results."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-neutral-25 dark:bg-neutral-900 border-b border-neutral-100 dark:border-neutral-800">
            <th className="text-left font-medium text-neutral-500 dark:text-neutral-400 text-xs uppercase tracking-wide px-5 py-2.5">
              ID
            </th>
            <th className="text-left font-medium text-neutral-500 dark:text-neutral-400 text-xs uppercase tracking-wide px-3 py-2.5">
              Title
            </th>
            <th className="text-left font-medium text-neutral-500 dark:text-neutral-400 text-xs uppercase tracking-wide px-3 py-2.5">
              Status
            </th>
            <th className="text-left font-medium text-neutral-500 dark:text-neutral-400 text-xs uppercase tracking-wide px-3 py-2.5">
              Priority
            </th>
            <th className="text-left font-medium text-neutral-500 dark:text-neutral-400 text-xs uppercase tracking-wide px-3 py-2.5">
              Assignee
            </th>
            <th className="text-left font-medium text-neutral-500 dark:text-neutral-400 text-xs uppercase tracking-wide px-3 py-2.5">
              Team
            </th>
            <th className="text-right font-medium text-neutral-500 dark:text-neutral-400 text-xs uppercase tracking-wide px-5 py-2.5">
              Updated
            </th>
          </tr>
        </thead>

        <tbody>
          {incidents.map((incident) => (
            <tr
              key={incident.id}
              onClick={() => onRowClick?.(incident)}
              className={[
                "h-10 border-b border-neutral-100 dark:border-neutral-800 last:border-b-0",
                "hover:bg-neutral-50 dark:hover:bg-neutral-800/60",
                "transition-colors duration-150",
                onRowClick ? "cursor-pointer" : "",
              ].join(" ")}
            >
              <td className="px-5 py-2 font-mono text-xs text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
                {incident.id}
              </td>
              <td className="px-3 py-2 text-neutral-700 dark:text-neutral-200 max-w-xs truncate">
                {incident.title}
              </td>
              <td className="px-3 py-2">
                <IncidentStatusBadge status={incident.status} />
              </td>
              <td className="px-3 py-2">
                <IncidentPriorityBadge priority={incident.priority} />
              </td>
              <td className="px-3 py-2 text-neutral-600 dark:text-neutral-300 whitespace-nowrap">
                {incident.assignee ?? (
                  <span className="text-neutral-400 dark:text-neutral-500">Unassigned</span>
                )}
              </td>
              <td className="px-3 py-2 text-neutral-600 dark:text-neutral-300 whitespace-nowrap">
                {incident.team}
              </td>
              <td className="px-5 py-2 text-right text-xs text-neutral-400 dark:text-neutral-500 whitespace-nowrap">
                {incident.updatedAt}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default IncidentTable;