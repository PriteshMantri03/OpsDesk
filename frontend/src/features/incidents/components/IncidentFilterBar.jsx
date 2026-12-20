import SearchInput from "../../../components/ui/SearchInput";
import Select from "../../../components/ui/Select";

function IncidentFilterBar({
    search,
    onSearchChange,
    status,
    onStatusChange,
    priority,
    onPriorityChange,
    statusOptions = [],
    priorityOptions = [],
}) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-6 py-4">
            <SearchInput
                value={search}
                onChange={onSearchChange}
                onClear={() => onSearchChange("")}
                placeholder="Search by ID, title, or reporter…"
                className="w-full sm:w-72"
            />

            <div className="flex items-center gap-2">
                <Select
                    value={status}
                    onChange={onStatusChange}
                    options={statusOptions}
                    placeholder="All Statuses"
                    allowClear
                />
                <Select
                    value={priority}
                    onChange={onPriorityChange}
                    options={priorityOptions}
                    placeholder="All Priorities"
                    allowClear
                />
            </div>
        </div>
    );
}

export default IncidentFilterBar;