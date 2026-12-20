import Badge from "../../../components/ui/Badge";

const STATUS_CONFIG = {
  open: { label: "Open", color: "indigo" },
  in_progress: { label: "In Progress", color: "violet" },
  on_hold: { label: "On Hold", color: "neutral" },
  resolved: { label: "Resolved", color: "green" },
  closed: { label: "Closed", color: "neutral" },
};

function IncidentStatusBadge({ status }) {
  const config = STATUS_CONFIG[status] ?? { label: status, color: "neutral" };

  return (
    <Badge color={config.color} dot shape="rounded">
      {config.label}
    </Badge>
  );
}

export default IncidentStatusBadge;