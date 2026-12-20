import { useState } from "react";
import { X } from "lucide-react";
import Select from "../../../components/ui/Select";
import AttachmentUpload from "./AttachmentUpload";
import { PRIORITY_OPTIONS } from "../constants";
import { useTeams } from "../../teams/hooks/useTeams";
import { useUsers } from "../../users/hooks/useUsers";

const CATEGORY_OPTIONS = [
    { value: "infrastructure", label: "Infrastructure" },
    { value: "application", label: "Application" },
    { value: "security", label: "Security" },
    { value: "data", label: "Data" },
    { value: "third_party", label: "Third-Party Service" },
];

/**
 * CreateIncidentForm
 *
 * Form body for creating an incident. Team/Assignee dropdowns are now
 * backed by real data (useTeams/useUsers) instead of hardcoded options.
 * Submission is delegated to the onSubmit prop - this component still
 * owns no API/mutation logic itself, consistent with the rest of the
 * app's form pattern.
 *
 * Props:
 * - onCancel: function
 * - onSubmit: function(payload) - called with the assembled incident payload
 * - isSubmitting: boolean
 */
function CreateIncidentForm({ onCancel, onSubmit, isSubmitting = false }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("medium");
    const [category, setCategory] = useState("");
    const [team, setTeam] = useState("");
    const [assignee, setAssignee] = useState("");
    const [tagInput, setTagInput] = useState("");
    const [tags, setTags] = useState([]);

    const { data: teamsData, isLoading: teamsLoading } = useTeams();
    const { data: usersData, isLoading: usersLoading } = useUsers({ isActive: true });

    const teamOptions = (teamsData?.teams ?? []).map((t) => ({
        value: t._id,
        label: t.name,
    }));

    const assigneeOptions = (usersData?.users ?? []).map((u) => ({
        value: u._id,
        label: `${u.firstName} ${u.lastName}`,
    }));

    const handleAddTag = (e) => {
        if (e.key === "Enter" && tagInput.trim() !== "") {
            e.preventDefault();
            setTags((prev) =>
                prev.includes(tagInput.trim()) ? prev : [...prev, tagInput.trim()]
            );
            setTagInput("");
        }
    };

    const removeTag = (tag) => {
        setTags((prev) => prev.filter((t) => t !== tag));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        onSubmit?.({
            title,
            description,
            priority,
            category: category || undefined,
            team: team || undefined,
            assignee: assignee || undefined,
            tags,
        });
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="rounded-md border border-neutral-800 bg-neutral-900 px-6 py-6 flex flex-col gap-5"
        >
            {/* Title */}
            <div className="flex flex-col gap-1.5">
                <label htmlFor="incident-title" className="text-sm font-medium text-neutral-200">
                    Incident Title <span className="text-red-500">*</span>
                </label>
                <input
                    id="incident-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Payment gateway timeout on checkout"
                    required
                    className={[
                        "h-8 rounded-[4px] px-2.5 text-sm",
                        "border border-neutral-700 bg-neutral-900",
                        "text-neutral-100 placeholder:text-neutral-500",
                        "outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-600/15",
                        "transition-colors duration-150",
                    ].join(" ")}
                />
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
                <label htmlFor="incident-description" className="text-sm font-medium text-neutral-200">
                    Description <span className="text-red-500">*</span>
                </label>
                <textarea
                    id="incident-description"
                    rows={5}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe what's happening, when it started, and who's affected…"
                    required
                    className={[
                        "rounded-[4px] px-2.5 py-2 text-sm resize-none",
                        "border border-neutral-700 bg-neutral-900",
                        "text-neutral-100 placeholder:text-neutral-500",
                        "outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-600/15",
                        "transition-colors duration-150",
                    ].join(" ")}
                />
            </div>

            {/* Priority / Category row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-neutral-200">Priority</label>
                    <Select
                        value={priority}
                        onChange={setPriority}
                        options={PRIORITY_OPTIONS}
                        className="w-full"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-neutral-200">Category</label>
                    <Select
                        value={category}
                        onChange={setCategory}
                        options={CATEGORY_OPTIONS}
                        placeholder="Select category"
                        className="w-full"
                    />
                </div>
            </div>

            {/* Team / Assignee row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-neutral-200">Team</label>
                    <Select
                        value={team}
                        onChange={setTeam}
                        options={teamOptions}
                        placeholder={teamsLoading ? "Loading teams…" : "Select team"}
                        className="w-full"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-neutral-200">
                        Assignee <span className="text-neutral-500 font-normal">(optional)</span>
                    </label>
                    <Select
                        value={assignee}
                        onChange={setAssignee}
                        options={assigneeOptions}
                        placeholder={usersLoading ? "Loading users…" : "Unassigned"}
                        className="w-full"
                    />
                </div>
            </div>

            {/* Attachments - UI only, no backend support yet */}
            <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-neutral-200">
                    Attachments <span className="text-neutral-500 font-normal">(optional)</span>
                </label>
                <AttachmentUpload />
            </div>

            {/* Tags */}
            <div className="flex flex-col gap-1.5">
                <label htmlFor="incident-tags" className="text-sm font-medium text-neutral-200">
                    Tags <span className="text-neutral-500 font-normal">(optional)</span>
                </label>

                {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-1">
                        {tags.map((tag) => (
                            <span
                                key={tag}
                                className="inline-flex items-center gap-1 h-6 rounded-[4px] px-2 bg-neutral-800 text-xs text-neutral-300"
                            >
                                {tag}
                                <button
                                    type="button"
                                    onClick={() => removeTag(tag)}
                                    aria-label={`Remove tag ${tag}`}
                                    className="text-neutral-500 hover:text-neutral-200 transition-colors duration-150"
                                >
                                    <X size={11} strokeWidth={1.5} aria-hidden="true" />
                                </button>
                            </span>
                        ))}
                    </div>
                )}

                <input
                    id="incident-tags"
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleAddTag}
                    placeholder="Type a tag and press Enter"
                    className={[
                        "h-8 rounded-[4px] px-2.5 text-sm",
                        "border border-neutral-700 bg-neutral-900",
                        "text-neutral-100 placeholder:text-neutral-500",
                        "outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-600/15",
                        "transition-colors duration-150",
                    ].join(" ")}
                />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-neutral-800 mt-1">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className={[
                        "h-8 rounded-[4px] px-3.5 text-sm font-medium",
                        "text-neutral-300 bg-neutral-800 hover:bg-neutral-700",
                        "disabled:opacity-60 disabled:cursor-not-allowed",
                        "transition-colors duration-150",
                        "outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900",
                    ].join(" ")}
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className={[
                        "h-8 rounded-[4px] px-4 text-sm font-medium",
                        "text-white bg-indigo-600 hover:bg-indigo-700",
                        "disabled:opacity-60 disabled:cursor-not-allowed",
                        "transition-colors duration-150",
                        "outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900",
                    ].join(" ")}
                >
                    {isSubmitting ? "Creating…" : "Create Incident"}
                </button>
            </div>
        </form>
    );
}

export default CreateIncidentForm;