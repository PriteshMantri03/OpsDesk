import { useState } from "react";
import { X } from "lucide-react";
import Select from "../../../components/ui/Select";
import { CATEGORY_OPTIONS } from "../constants";

/**
 * EditIncidentForm
 *
 * Inline edit form for updating an incident's general fields
 * (title, description, category, tags) on IncidentDetailsPage.
 */
function EditIncidentForm({
    incident,
    onCancel,
    onSubmit,
    isSubmitting = false,
    errorMessage = "",
}) {
    const [title, setTitle] = useState(incident?.title ?? "");
    const [description, setDescription] = useState(incident?.description ?? "");
    const [category, setCategory] = useState(incident?.category ?? "");
    const [tagInput, setTagInput] = useState("");
    const [tags, setTags] = useState(incident?.tags ?? []);
    const [validationError, setValidationError] = useState("");

    const handleAddTag = (e) => {
        if (e.key === "Enter" && tagInput.trim() !== "") {
            e.preventDefault();
            const nextTag = tagInput.trim();
            setTags((prev) => (prev.includes(nextTag) ? prev : [...prev, nextTag]));
            setTagInput("");
        }
    };

    const removeTag = (tag) => {
        setTags((prev) => prev.filter((t) => t !== tag));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setValidationError("");

        const trimmedTitle = title.trim();
        const trimmedDescription = description.trim();

        if (!trimmedTitle || !trimmedDescription) {
            setValidationError("Title and description are required.");
            return;
        }

        onSubmit?.({
            title: trimmedTitle,
            description: trimmedDescription,
            category: category || undefined,
            tags,
        });
    };

    const displayError = validationError || errorMessage;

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
            <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-neutral-800 dark:text-neutral-50">
                    Edit Incident
                </h2>
            </div>

            {displayError && (
                <div
                    role="alert"
                    className="rounded-md border border-red-800 bg-red-950/30 px-3 py-2 text-sm text-red-400"
                >
                    {displayError}
                </div>
            )}

            <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-incident-title" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                    Title <span className="text-red-500">*</span>
                </label>
                <input
                    id="edit-incident-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    disabled={isSubmitting}
                    required
                    className={inputClassName}
                />
            </div>

            <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-incident-description" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                    Description <span className="text-red-500">*</span>
                </label>
                <textarea
                    id="edit-incident-description"
                    rows={5}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    disabled={isSubmitting}
                    required
                    className={[
                        "rounded-[4px] px-2.5 py-2 text-sm resize-none",
                        "border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900",
                        "text-neutral-800 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500",
                        "outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-600/15",
                        "transition-colors duration-150",
                    ].join(" ")}
                />
            </div>

            <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                    Category
                </label>
                <Select
                    value={category}
                    onChange={setCategory}
                    options={CATEGORY_OPTIONS}
                    placeholder="Select category"
                    className="w-full"
                />
            </div>

            <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-incident-tags" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                    Tags <span className="text-neutral-400 dark:text-neutral-500 font-normal">(optional)</span>
                </label>

                {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-1">
                        {tags.map((tag) => (
                            <span
                                key={tag}
                                className="inline-flex items-center gap-1 h-6 rounded-[4px] px-2 bg-neutral-100 dark:bg-neutral-800 text-xs text-neutral-700 dark:text-neutral-300"
                            >
                                {tag}
                                <button
                                    type="button"
                                    onClick={() => removeTag(tag)}
                                    disabled={isSubmitting}
                                    aria-label={`Remove tag ${tag}`}
                                    className="text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors duration-150"
                                >
                                    <X size={11} strokeWidth={1.5} aria-hidden="true" />
                                </button>
                            </span>
                        ))}
                    </div>
                )}

                <input
                    id="edit-incident-tags"
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleAddTag}
                    disabled={isSubmitting}
                    placeholder="Type a tag and press Enter"
                    className={inputClassName}
                />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className={[
                        "h-8 rounded-[4px] px-3.5 text-sm font-medium",
                        "text-neutral-700 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700",
                        "disabled:opacity-60 disabled:cursor-not-allowed",
                        "transition-colors duration-150",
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
                    ].join(" ")}
                >
                    {isSubmitting ? "Saving…" : "Save Changes"}
                </button>
            </div>
        </form>
    );
}

export default EditIncidentForm;
