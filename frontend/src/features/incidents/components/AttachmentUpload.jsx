import { useRef, useState } from "react";
import { Paperclip, X, File } from "lucide-react";

function AttachmentUpload({ className = "" }) {
    const inputRef = useRef(null);
    const [files, setFiles] = useState([]);
    const [isDragging, setIsDragging] = useState(false);

    const addFiles = (fileList) => {
        const incoming = Array.from(fileList).map((file) => ({
            id: `${file.name}-${file.size}-${file.lastModified}`,
            name: file.name,
            size: file.size,
        }));
        setFiles((prev) => {
            const existingIds = new Set(prev.map((f) => f.id));
            const deduped = incoming.filter((f) => !existingIds.has(f.id));
            return [...prev, ...deduped];
        });
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files?.length) {
            addFiles(e.dataTransfer.files);
        }
    };

    const removeFile = (id) => {
        setFiles((prev) => prev.filter((f) => f.id !== id));
    };

    const formatSize = (bytes) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    return (
        <div className={className}>
            <div
                onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                className={[
                    "flex flex-col items-center justify-center gap-2 rounded-[4px] px-4 py-6 cursor-pointer",
                    "border border-dashed",
                    isDragging
                        ? "border-indigo-600 bg-indigo-950/30"
                        : "border-neutral-700 hover:border-neutral-600 hover:bg-neutral-800/40",
                    "transition-colors duration-150",
                ].join(" ")}
            >
                <Paperclip size={18} strokeWidth={1.5} className="text-neutral-500" aria-hidden="true" />
                <p className="text-sm text-neutral-400">
                    <span className="text-indigo-400 font-medium">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-neutral-500">PNG, JPG, PDF, or LOG up to 10MB</p>

                <input
                    ref={inputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                        if (e.target.files?.length) addFiles(e.target.files);
                        e.target.value = "";
                    }}
                />
            </div>

            {files.length > 0 && (
                <ul className="mt-3 flex flex-col gap-2">
                    {files.map((file) => (
                        <li
                            key={file.id}
                            className={[
                                "flex items-center gap-2 rounded-[4px] px-3 py-2",
                                "border border-neutral-800 bg-neutral-900",
                            ].join(" ")}
                        >
                            <File size={14} strokeWidth={1.5} className="text-neutral-500 shrink-0" aria-hidden="true" />

                            <span className="flex-1 min-w-0 truncate text-sm text-neutral-200">
                                {file.name}
                            </span>

                            <span className="text-xs text-neutral-500 shrink-0">
                                {formatSize(file.size)}
                            </span>

                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    removeFile(file.id);
                                }}
                                aria-label={`Remove ${file.name}`}
                                className={[
                                    "flex items-center justify-center h-5 w-5 rounded-full shrink-0",
                                    "text-neutral-500 hover:text-neutral-200 hover:bg-neutral-800",
                                    "transition-colors duration-150",
                                ].join(" ")}
                            >
                                <X size={12} strokeWidth={1.5} aria-hidden="true" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default AttachmentUpload;