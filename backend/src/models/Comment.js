const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
    {
        // The incident this comment belongs to
        incident: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Incident",
            required: true,
        },

        // The user who wrote the comment
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        // The actual comment text
        content: {
            type: String,
            required: true,
            trim: true,
        },

        // Users mentioned in this comment (for @mention notifications later)
        mentions: {
            type: [
                {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                },
            ],
            default: [],
        },
    },
    { timestamps: true } // adds createdAt & updatedAt automatically
);

module.exports = mongoose.model("Comment", commentSchema);