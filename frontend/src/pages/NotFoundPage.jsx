import { Link } from "react-router-dom";
import { FileQuestion } from "lucide-react";
import EmptyState from "../components/shared/EmptyState";

function NotFoundPage() {
    return (
        <div className="flex flex-col h-full">
            <div className="flex-1 flex items-center justify-center">
                <EmptyState
                    icon={FileQuestion}
                    title="Page not found"
                    description="The page you're looking for doesn't exist or may have been moved."
                    action={
                        <Link
                            to="/"
                            className={[
                                "inline-flex items-center h-8 rounded-[4px] px-3.5",
                                "text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700",
                                "transition-colors duration-150",
                                "outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2",
                            ].join(" ")}
                        >
                            Back to Dashboard
                        </Link>
                    }
                />
            </div>
        </div>
    );
}

export default NotFoundPage;