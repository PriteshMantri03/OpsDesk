const express = require("express");
const {
    createComment,
    getCommentsForIncident,
    updateComment,
    deleteComment,
} = require("../controllers/commentController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All comment routes require authentication
router.use(protect);

// @route   POST /api/incidents/:incidentId/comments
// @desc    Add a comment to an incident
// @access  Private (any authenticated user)
router.post("/incidents/:incidentId/comments", createComment);

// @route   GET /api/incidents/:incidentId/comments
// @desc    Get all comments for an incident
// @access  Private (any authenticated user)
router.get("/incidents/:incidentId/comments", getCommentsForIncident);

// @route   PATCH /api/comments/:id
// @desc    Edit a comment's content
// @access  Private (author only - enforced in controller)
router.patch("/comments/:id", updateComment);

// @route   DELETE /api/comments/:id
// @desc    Delete a comment
// @access  Private (author, or admin/manager - enforced in controller)
router.delete("/comments/:id", deleteComment);

module.exports = router;