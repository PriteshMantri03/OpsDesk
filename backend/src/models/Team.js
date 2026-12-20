const mongoose = require("mongoose");

const teamSchema = new mongoose.Schema(
    {
        // Team display name (e.g. "Platform", "Payments")
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        // Short description of what this team owns/handles
        description: {
            type: String,
            trim: true,
            default: "",
        },

        // Users belonging to this team
        members: {
            type: [
                {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                },
            ],
        },

        // The user leading/managing this team (optional)
        lead: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
    },
    { timestamps: true } // adds createdAt & updatedAt automatically
);

module.exports = mongoose.model("Team", teamSchema);