const mongoose = require("mongoose");
const Incident = require("../models/Incident");
const User = require("../models/User");
const Team = require("../models/Team");

const VALID_PRIORITIES = ["low", "medium", "high", "critical"];
const VALID_CATEGORIES = ["infrastructure", "application", "security", "data", "third_party"];
const VALID_STATUSES = ["open", "in_progress", "on_hold", "resolved", "closed"];
const MAX_PAGE_SIZE = 100;

const parsePositiveInteger = (value) => {
    if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
        return null;
    }

    const parsed = Number(value);
    return Number.isSafeInteger(parsed) ? parsed : null;
};

/**
 * Helper to validate MongoDB ObjectId format before querying.
 * Prevents CastError -> unhandled 500s on malformed IDs.
 */
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * @route   POST /api/incidents
 * @desc    Create a new incident
 * @access  Private (admin, manager, engineer)
 */
const createIncident = async (req, res) => {
    try {
        const { title, description, priority, category, team, assignee, tags } = req.body || {};

        if (typeof title !== "string" || !title.trim() || typeof description !== "string" || !description.trim()) {
            return res.status(400).json({
                success: false,
                message: "Title and description are required",
            });
        }

        if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
            return res.status(400).json({
                success: false,
                message: "Invalid priority value",
            });
        }

        if (category !== undefined && !VALID_CATEGORIES.includes(category)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category value",
            });
        }

        if (tags !== undefined && (!Array.isArray(tags) || tags.some((t) => typeof t !== "string"))) {
            return res.status(400).json({
                success: false,
                message: "Tags must be an array of strings",
            });
        }

        if (team !== undefined && team !== null) {
            if (!isValidObjectId(team)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid team ID",
                });
            }
            const existingTeam = await Team.exists({ _id: team });
            if (!existingTeam) {
                return res.status(404).json({
                    success: false,
                    message: "Team not found",
                });
            }
        }

        if (assignee !== undefined && assignee !== null) {
            if (!isValidObjectId(assignee)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid assignee ID",
                });
            }
            const assigneeUser = await User.findById(assignee).select("isActive");
            if (!assigneeUser) {
                return res.status(404).json({
                    success: false,
                    message: "Assignee not found",
                });
            }
            if (!assigneeUser.isActive) {
                return res.status(400).json({
                    success: false,
                    message: "Cannot assign incident to a deactivated user",
                });
            }
        }

        const incident = await Incident.create({
            title: title.trim(),
            description: description.trim(),
            priority,
            category,
            team,
            assignee,
            tags,
            reporter: req.user._id, // always the logged-in user, never trust client input here
        });

        res.status(201).json({
            success: true,
            message: "Incident created successfully",
            incident,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
            });
        }

        console.error("createIncident error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   GET /api/incidents
 * @desc    Get all incidents (supports filters + pagination)
 * @access  Private
 */
const getIncidents = async (req, res) => {
    try {
        const { status, priority, assignee, search, page = 1, limit = 10 } = req.query;

        const pageNum = typeof page === "number" ? page : parsePositiveInteger(page);
        const requestedLimit = typeof limit === "number" ? limit : parsePositiveInteger(limit);
        if (
            !Number.isSafeInteger(pageNum) ||
            pageNum < 1 ||
            !Number.isSafeInteger(requestedLimit) ||
            requestedLimit < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Page and limit must be positive integers",
            });
        }

        const limitNum = Math.min(requestedLimit, MAX_PAGE_SIZE);
        const skip = (pageNum - 1) * limitNum;
        if (!Number.isSafeInteger(skip)) {
            return res.status(400).json({
                success: false,
                message: "Page is too large",
            });
        }

        const filter = {};
        if (status) filter.status = status;
        if (priority) filter.priority = priority;
        if (assignee) {
            if (!isValidObjectId(assignee)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid assignee ID",
                });
            }
            filter.assignee = assignee;
        }

        if (search && search.trim()) {
            const term = search.trim();
            const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const regex = new RegExp(escaped, "i");

            const matchingUsers = await User.find({
                $or: [{ firstName: regex }, { lastName: regex }, { email: regex }],
            }).select("_id");

            const orConditions = [{ title: regex }];
            if (matchingUsers.length > 0) {
                orConditions.push({ reporter: { $in: matchingUsers.map((u) => u._id) } });
            }
            if (isValidObjectId(term)) {
                orConditions.push({ _id: term });
            }

            filter.$or = orConditions;
        }

        const [incidents, total] = await Promise.all([
            Incident.find(filter)
                .populate("reporter", "firstName lastName email")
                .populate("assignee", "firstName lastName email")
                .populate("team", "name")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum),
            Incident.countDocuments(filter),
        ]);

        res.status(200).json({
            success: true,
            count: incidents.length,
            total,
            page: pageNum,
            totalPages: Math.ceil(total / limitNum),
            incidents,
        });
    } catch (error) {
        console.error("getIncidents error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   GET /api/incidents/:id
 * @desc    Get a single incident by ID
 * @access  Private
 */
const getIncidentById = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident ID",
            });
        }

        const incident = await Incident.findById(req.params.id)
            .populate("reporter", "firstName lastName email")
            .populate("assignee", "firstName lastName email")
            .populate("team", "name");

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found",
            });
        }

        res.status(200).json({
            success: true,
            incident,
        });
    } catch (error) {
        console.error("getIncidentById error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   PATCH /api/incidents/:id
 * @desc    Update general incident fields (title, description, category, tags)
 * @access  Private
 */
const updateIncident = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident ID",
            });
        }

        const { title, description, category, tags } = req.body || {};

        if (title !== undefined && (typeof title !== "string" || !title.trim())) {
            return res.status(400).json({
                success: false,
                message: "Title cannot be empty",
            });
        }

        if (description !== undefined && (typeof description !== "string" || !description.trim())) {
            return res.status(400).json({
                success: false,
                message: "Description cannot be empty",
            });
        }

        if (category !== undefined && !VALID_CATEGORIES.includes(category)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category value",
            });
        }

        if (tags !== undefined && (!Array.isArray(tags) || tags.some((t) => typeof t !== "string"))) {
            return res.status(400).json({
                success: false,
                message: "Tags must be an array of strings",
            });
        }

        const incident = await Incident.findById(req.params.id);

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found",
            });
        }

        // Use !== undefined so valid updates are applied without overwriting omitted fields
        if (title !== undefined) incident.title = title.trim();
        if (description !== undefined) incident.description = description.trim();
        if (category !== undefined) incident.category = category;
        if (tags !== undefined) incident.tags = tags;

        await incident.save();

        res.status(200).json({
            success: true,
            message: "Incident updated successfully",
            incident,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
            });
        }

        console.error("updateIncident error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   PATCH /api/incidents/:id/status
 * @desc    Update incident status (with resolvedAt/closedAt tracking)
 * @access  Private (manager, admin, engineer - not viewer)
 */
const updateIncidentStatus = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident ID",
            });
        }

        const { status } = req.body || {};

        if (!status || !VALID_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid status",
            });
        }

        const incident = await Incident.findById(req.params.id);

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found",
            });
        }

        incident.status = status;

        // Set timestamps on entering resolved/closed, and clear them if the
        // incident moves back out of that state (e.g. reopened) so the
        // timestamps always reflect the CURRENT lifecycle state, not history
        incident.resolvedAt = status === "resolved" ? new Date() : null;
        incident.closedAt = status === "closed" ? new Date() : null;

        await incident.save();

        res.status(200).json({
            success: true,
            message: "Incident status updated successfully",
            incident,
        });
    } catch (error) {
        console.error("updateIncidentStatus error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   PATCH /api/incidents/:id/assign
 * @desc    Assign or reassign an incident to a user
 * @access  Private (manager, admin only - per RBAC)
 */
const assignIncident = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident ID",
            });
        }

        const { assigneeId } = req.body;

        if (!assigneeId || !isValidObjectId(assigneeId)) {
            return res.status(400).json({
                success: false,
                message: "A valid assigneeId is required",
            });
        }

        const user = await User.findById(assigneeId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Assignee not found",
            });
        }

        if (!user.isActive) {
            return res.status(400).json({
                success: false,
                message: "Cannot assign incident to a deactivated user",
            });
        }

        const incident = await Incident.findById(req.params.id);
        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found",
            });
        }

        incident.assignee = assigneeId;
        await incident.save();

        res.status(200).json({
            success: true,
            message: "Incident assigned successfully",
            incident,
        });
    } catch (error) {
        console.error("assignIncident error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   DELETE /api/incidents/:id
 * @desc    Delete an incident
 * @access  Private (manager, admin only - per RBAC)
 */
const deleteIncident = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident ID",
            });
        }

        const incident = await Incident.findById(req.params.id);

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found",
            });
        }

        await incident.deleteOne();

        res.status(200).json({
            success: true,
            message: "Incident deleted successfully",
        });
    } catch (error) {
        console.error("deleteIncident error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

module.exports = {
    createIncident,
    getIncidents,
    getIncidentById,
    updateIncident,
    updateIncidentStatus,
    assignIncident,
    deleteIncident,
};