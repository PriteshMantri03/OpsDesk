import { useState } from "react";
import { Send } from "lucide-react";
import CommentCard from "./CommentCard";

/**
 * CommentsSection
 *
 * Comments tab content for the Incident Details page. Now wired to a
 * real onSubmit handler passed down from the page - this component
 * still owns no API logic itself, only local input state and calling
 * the provided callback, consistent with the rest of the form patterns
 * in this app (e.g. CreateIncidentForm).
 *
 * Props:
 * - comments, emptyLabel (as before)
 * - onSubmit: function(content) - called when the composer is submitted
 * - isSubmitting: boolean - disables input/button while a comment posts
 */
function CommentsSection({ comments = [], emptyLabel = "No comments yet", onSubmit, isSubmitting = false }) {
    const [draft, setDraft] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!draft.trim() || !onSubmit) return;
        onSubmit(draft.trim());
        setDraft("");
    };

    return (
        <div className="rounded-md border border-neutral-100 dark:border-neutral-800 bg-white dark:bg-neutral-900">
            <div className="px-5 py-4 border-b border-neutral-100 dark:border-neutral-800">
                <h2 className="text-sm font-semibold text-neutral-800 dark:text-neutral-50">
                    Comments
                </h2>
            </div>

            <div className="px-5">
                {comments.length === 0 ? (
                    <p className="text-sm text-neutral-400 dark:text-neutral-500 text-center py-6">
                        {emptyLabel}
                    </p>
                ) : (
                    comments.map((comment) => (
                        <CommentCard
                            key={comment._id}
                            author={`${comment.author?.firstName ?? ""} ${comment.author?.lastName ?? ""}`.trim()}
                            time={new Date(comment.createdAt).toLocaleString()}
                            content={comment.content}
                        />
                    ))
                )}
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-2 px-5 py-3 border-t border-neutral-100 dark:border-neutral-800">
                <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    disabled={isSubmitting}
                    placeholder="Add a comment…"
                    className={[
                        "flex-1 h-8 rounded-[4px] px-2.5 text-sm",
                        "border border-neutral-700 bg-neutral-900",
                        "text-neutral-100 placeholder:text-neutral-500",
                        "outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-600/15",
                        "disabled:opacity-60",
                        "transition-colors duration-150",
                    ].join(" ")}
                />
                <button
                    type="submit"
                    disabled={isSubmitting || !draft.trim()}
                    aria-label="Post comment"
                    className={[
                        "flex items-center justify-center h-8 w-8 rounded-[4px] shrink-0",
                        "bg-indigo-600 hover:bg-indigo-700 text-white",
                        "disabled:opacity-40 disabled:cursor-not-allowed disabled:bg-neutral-800",
                        "transition-colors duration-150",
                    ].join(" ")}
                >
                    <Send size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>
            </form>
        </div>
    );
}

export default CommentsSection;