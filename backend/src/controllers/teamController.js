const mongoose = require("mongoose");
const Team = require("../models/Team");
const User = require("../models/User");
const Incident = require("../models/Incident");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * @route   POST /api/teams
 * @desc    Create a new team
 * @access  Private (admin only)
 */
const createTeam = async (req, res) => {
    try {
        const { name, description, lead } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Team name is required",
            });
        }

        const existingTeam = await Team.findOne({ name });
        if (existingTeam) {
            return res.status(409).json({
                success: false,
                message: "A team with this name already exists",
            });
        }

        // Validate lead reference before creating, if provided
        if (lead !== undefined && lead !== null) {
            if (!isValidObjectId(lead)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid lead ID",
                });
            }

            const leadUser = await User.findById(lead);
            if (!leadUser) {
                return res.status(404).json({
                    success: false,
                    message: "Lead user not found",
                });
            }
        }

        const team = await Team.create({ name, description, lead });

        const populatedTeam = await team.populate([
            { path: "lead", select: "firstName lastName email" },
            { path: "members", select: "firstName lastName email" },
        ]);

        res.status(201).json({
            success: true,
            message: "Team created successfully",
            team: populatedTeam,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        console.error("createTeam error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   GET /api/teams
 * @desc    Get all teams
 * @access  Private (all authenticated roles)
 */
const getTeams = async (req, res) => {
    try {
        const teams = await Team.find()
            .populate("lead", "firstName lastName email")
            .populate("members", "firstName lastName email")
            .sort({ name: 1 });

        res.status(200).json({
            success: true,
            count: teams.length,
            teams,
        });
    } catch (error) {
        console.error("getTeams error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   GET /api/teams/:id
 * @desc    Get a single team by ID
 * @access  Private (all authenticated roles)
 */
const getTeamById = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid team ID",
            });
        }

        const team = await Team.findById(req.params.id)
            .populate("lead", "firstName lastName email")
            .populate("members", "firstName lastName email");

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found",
            });
        }

        res.status(200).json({
            success: true,
            team,
        });
    } catch (error) {
        console.error("getTeamById error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   PATCH /api/teams/:id
 * @desc    Update a team's name/description/lead
 * @access  Private (admin only)
 */
const updateTeam = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid team ID",
            });
        }

        const { name, description, lead } = req.body;

        const team = await Team.findById(req.params.id);
        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found",
            });
        }

        // Prevent renaming to a name already used by a DIFFERENT team
        if (name !== undefined && name !== team.name) {
            const nameClash = await Team.findOne({ name, _id: { $ne: team._id } });
            if (nameClash) {
                return res.status(409).json({
                    success: false,
                    message: "Another team already uses this name",
                });
            }
            team.name = name;
        }

        if (description !== undefined) team.description = description;

        if (lead !== undefined) {
            if (lead === null) {
                team.lead = null;
            } else {
                if (!isValidObjectId(lead)) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid lead ID",
                    });
                }

                const leadUser = await User.findById(lead);
                if (!leadUser) {
                    return res.status(404).json({
                        success: false,
                        message: "Lead user not found",
                    });
                }

                team.lead = lead;
            }
        }

        await team.save();

        const populatedTeam = await team.populate([
            { path: "lead", select: "firstName lastName email" },
            { path: "members", select: "firstName lastName email" },
        ]);

        res.status(200).json({
            success: true,
            message: "Team updated successfully",
            team: populatedTeam,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        console.error("updateTeam error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   PATCH /api/teams/:id/members
 * @desc    Add a member to a team
 * @access  Private (admin only)
 */
const addTeamMember = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid team ID",
            });
        }

        const { userId } = req.body;

        if (!userId || !isValidObjectId(userId)) {
            return res.status(400).json({
                success: false,
                message: "A valid userId is required",
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        const team = await Team.findById(req.params.id);
        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found",
            });
        }

        const alreadyMember = team.members.some(
            (memberId) => memberId.toString() === userId
        );

        if (!alreadyMember) {
            team.members.push(userId);
            await team.save();
        }

        const populatedTeam = await team.populate([
            { path: "lead", select: "firstName lastName email" },
            { path: "members", select: "firstName lastName email" },
        ]);

        res.status(200).json({
            success: true,
            message: "Member added successfully",
            team: populatedTeam,
        });
    } catch (error) {
        console.error("addTeamMember error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   DELETE /api/teams/:id/members/:userId
 * @desc    Remove a member from a team
 * @access  Private (admin only)
 */
const removeTeamMember = async (req, res) => {
    try {
        const { id, userId } = req.params;

        if (!isValidObjectId(id) || !isValidObjectId(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid team or user ID",
            });
        }

        const team = await Team.findById(id);
        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found",
            });
        }

        team.members = team.members.filter(
            (memberId) => memberId.toString() !== userId
        );

        await team.save();

        const populatedTeam = await team.populate([
            { path: "lead", select: "firstName lastName email" },
            { path: "members", select: "firstName lastName email" },
        ]);

        res.status(200).json({
            success: true,
            message: "Member removed successfully",
            team: populatedTeam,
        });
    } catch (error) {
        console.error("removeTeamMember error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   DELETE /api/teams/:id
 * @desc    Delete a team (blocked if incidents still reference it)
 * @access  Private (admin only)
 */
const deleteTeam = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid team ID",
            });
        }

        const team = await Team.findById(req.params.id);
        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found",
            });
        }

        // Prevent deletion if any incident still references this team,
        // avoiding orphaned/dangling references
        const linkedIncidentCount = await Incident.countDocuments({ team: team._id });
        if (linkedIncidentCount > 0) {
            return res.status(409).json({
                success: false,
                message: `Cannot delete team - ${linkedIncidentCount} incident(s) still reference it`,
            });
        }

        await team.deleteOne();

        res.status(200).json({
            success: true,
            message: "Team deleted successfully",
        });
    } catch (error) {
        console.error("deleteTeam error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

module.exports = {
    createTeam,
    getTeams,
    getTeamById,
    updateTeam,
    addTeamMember,
    removeTeamMember,
    deleteTeam,
};