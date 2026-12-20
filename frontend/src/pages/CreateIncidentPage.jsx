import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import CreateIncidentForm from "../features/incidents/components/CreateIncidentForm";
import { useCreateIncident } from "../features/incidents/hooks/useCreateIncident";

function CreateIncidentPage() {
  const navigate = useNavigate();
  const { mutate: createIncident, isPending } = useCreateIncident();
  const [submitError, setSubmitError] = useState("");

  const handleSubmit = (payload) => {
    setSubmitError("");
    createIncident(payload, {
      onSuccess: () => navigate("/incidents"),
      onError: (err) => {
        setSubmitError(
          err.response?.data?.message || "Something went wrong. Please try again."
        );
      },
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-5 border-b border-neutral-800">
        <button
          type="button"
          onClick={() => navigate("/incidents")}
          className={[
            "inline-flex items-center gap-1.5 text-sm text-neutral-400 hover:text-neutral-100",
            "mb-3 transition-colors duration-150",
            "outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-[4px]",
          ].join(" ")}
        >
          <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
          Back to Incidents
        </button>

        <h1 className="text-xl font-semibold text-neutral-50">Create Incident</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Report a new incident so it can be triaged, assigned, and resolved.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="max-w-2xl">
          {submitError && (
            <div className="mb-4 rounded-md border border-red-800 bg-red-950/30 px-4 py-3 text-sm text-red-400">
              {submitError}
            </div>
          )}

          <CreateIncidentForm
            onCancel={() => navigate("/incidents")}
            onSubmit={handleSubmit}
            isSubmitting={isPending}
          />
        </div>
      </div>
    </div>
  );
}

export default CreateIncidentPage;