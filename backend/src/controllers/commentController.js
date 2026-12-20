const mongoose = require("mongoose");
const Comment = require("../models/Comment");
const Incident = require("../models/Incident");
const User = require("../models/User");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * @route   POST /api/incidents/:incidentId/comments
 * @desc    Add a comment to an incident
 * @access  Private (any authenticated user)
 */
const createComment = async (req, res) => {
    try {
        const { incidentId } = req.params;
        const { content, mentions } = req.body;

        if (!isValidObjectId(incidentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident ID",
            });
        }

        if (!content || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment content is required",
            });
        }

        const incident = await Incident.findById(incidentId);
        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found",
            });
        }

        // Normalize and validate mentions before hitting the DB
        let uniqueMentions = [];

        if (mentions !== undefined) {
            if (!Array.isArray(mentions)) {
                return res.status(400).json({
                    success: false,
                    message: "Mentions must be an array",
                });
            }

            // Deduplicate before validating existence, so repeated IDs
            // don't waste a DB lookup or get stored redundantly
            uniqueMentions = [...new Set(mentions)];

            if (uniqueMentions.length > 0) {
                const invalidIds = uniqueMentions.filter((id) => !isValidObjectId(id));
                if (invalidIds.length > 0) {
                    return res.status(400).json({
                        success: false,
                        message: "One or more mention IDs are invalid",
                    });
                }

                const existingUsers = await User.find({ _id: { $in: uniqueMentions } }).select("_id");
                if (existingUsers.length !== uniqueMentions.length) {
                    return res.status(404).json({
                        success: false,
                        message: "One or more mentioned users were not found",
                    });
                }
            }
        }

        const comment = await Comment.create({
            incident: incidentId,
            author: req.user._id, // always the logged-in user, never trust client input
            content: content.trim(),
            mentions: uniqueMentions,
        });

        const populatedComment = await comment.populate([
            { path: "author", select: "firstName lastName email" },
            { path: "mentions", select: "firstName lastName email" },
        ]);

        res.status(201).json({
            success: true,
            message: "Comment added successfully",
            comment: populatedComment,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        console.error("createComment error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   GET /api/incidents/:incidentId/comments
 * @desc    Get all comments for an incident
 * @access  Private (any authenticated user)
 */
const getCommentsForIncident = async (req, res) => {
    try {
        const { incidentId } = req.params;

        if (!isValidObjectId(incidentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident ID",
            });
        }

        const incident = await Incident.findById(incidentId);
        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found",
            });
        }

        const comments = await Comment.find({ incident: incidentId })
            .populate("author", "firstName lastName email")
            .populate("mentions", "firstName lastName email")
            .sort({ createdAt: 1 }); // chronological order for a comment thread

        res.status(200).json({
            success: true,
            count: comments.length,
            comments,
        });
    } catch (error) {
        console.error("getCommentsForIncident error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   PATCH /api/comments/:id
 * @desc    Edit a comment's content
 * @access  Private (author only)
 */
const updateComment = async (req, res) => {
    try {
        const { id } = req.params;
        const { content } = req.body;

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid comment ID",
            });
        }

        if (!content || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment content is required",
            });
        }

        const comment = await Comment.findById(id);
        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found",
            });
        }

        // Only the original author can edit their own comment
        if (comment.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not permitted to edit this comment",
            });
        }

        comment.content = content.trim();
        await comment.save();

        const populatedComment = await comment.populate([
            { path: "author", select: "firstName lastName email" },
            { path: "mentions", select: "firstName lastName email" },
        ]);

        res.status(200).json({
            success: true,
            message: "Comment updated successfully",
            comment: populatedComment,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        console.error("updateComment error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   DELETE /api/comments/:id
 * @desc    Delete a comment
 * @access  Private (author, or admin/manager for moderation)
 */
const deleteComment = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid comment ID",
            });
        }

        const comment = await Comment.findById(id);
        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found",
            });
        }

        const isAuthor = comment.author.toString() === req.user._id.toString();
        const isModerator = ["admin", "manager"].includes(req.user.role);

        if (!isAuthor && !isModerator) {
            return res.status(403).json({
                success: false,
                message: "You are not permitted to delete this comment",
            });
        }

        await comment.deleteOne();

        res.status(200).json({
            success: true,
            message: "Comment deleted successfully",
        });
    } catch (error) {
        console.error("deleteComment error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

module.exports = {
    createComment,
    getCommentsForIncident,
    updateComment,
    deleteComment,
};