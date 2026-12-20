const express = require("express");
const {
    createTeam,
    getTeams,
    getTeamById,
    updateTeam,
    addTeamMember,
    removeTeamMember,
    deleteTeam,
} = require("../controllers/teamController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// All team routes require authentication
router.use(protect);

// @route   POST /api/teams
// @desc    Create a new team
// @access  Private (admin only)
router.post("/", authorize("admin"), createTeam);

// @route   GET /api/teams
// @desc    Get all teams
// @access  Private (all authenticated roles)
router.get("/", getTeams);

// @route   GET /api/teams/:id
// @desc    Get a single team by ID
// @access  Private (all authenticated roles)
router.get("/:id", getTeamById);

// @route   PATCH /api/teams/:id
// @desc    Update a team's name/description/lead
// @access  Private (admin only)
router.patch("/:id", authorize("admin"), updateTeam);

// @route   PATCH /api/teams/:id/members
// @desc    Add a member to a team
// @access  Private (admin only)
router.patch("/:id/members", authorize("admin"), addTeamMember);

// @route   DELETE /api/teams/:id/members/:userId
// @desc    Remove a member from a team
// @access  Private (admin only)
router.delete("/:id/members/:userId", authorize("admin"), removeTeamMember);

// @route   DELETE /api/teams/:id
// @desc    Delete a team (blocked if incidents still reference it)
// @access  Private (admin only)
router.delete("/:id", authorize("admin"), deleteTeam);

module.exports = router;