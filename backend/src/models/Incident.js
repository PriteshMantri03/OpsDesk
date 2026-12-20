const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema(
    {
        // Human-readable title of the incident
        title: {
            type: String,
            required: true,
            trim: true,
        },

        // Detailed description of what happened
        description: {
            type: String,
            required: true,
            trim: true,
        },

        // Current lifecycle stage of the incident
        status: {
            type: String,
            enum: ["open", "in_progress", "on_hold", "resolved", "closed"],
            default: "open",
        },

        // Severity level - drives urgency and SLA tracking
        priority: {
            type: String,
            enum: ["low", "medium", "high", "critical"],
            default: "medium",
        },

        // Broad classification of the incident type
        category: {
            type: String,
            enum: ["infrastructure", "application", "security", "data", "third_party"],
        },

        // Reference to the User who reported this incident
        reporter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        // Reference to the User currently assigned to resolve it (optional at creation)
        assignee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },

        // Team responsible for this incident
        team: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Team",
            default: null,
        },

        // Free-form labels for filtering/categorization
        tags: {
            type: [String],
            default: [],
        },

        attachments: {
            type: [String],
            default: [],
        },

        // Set when status moves to resolved - useful for resolution-time metrics
        resolvedAt: {
            type: Date,
            default: null,
        },

        // Set when status moves to closed
        closedAt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true } // adds createdAt & updatedAt automatically
);

const Incident = mongoose.model("Incident", incidentSchema);

module.exports = Incident;