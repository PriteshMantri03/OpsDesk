const express = require("express");
const {
    createIncident,
    getIncidents,
    getIncidentById,
    updateIncident,
    updateIncidentStatus,
    assignIncident,
    deleteIncident,
} = require("../controllers/incidentController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// All incident routes require authentication
router.use(protect);

// @route   POST /api/incidents
// @desc    Create a new incident
// @access  Private (all authenticated roles, per Product Blueprint RBAC §3)
router.post("/",authorize("admin", "manager", "engineer"), createIncident);

// @route   GET /api/incidents
// @desc    Get all incidents (filterable, paginated)
// @access  Private (all authenticated roles)
router.get("/", getIncidents);

// @route   GET /api/incidents/:id
// @desc    Get a single incident by ID
// @access  Private (all authenticated roles)
router.get("/:id", getIncidentById);

// @route   PATCH /api/incidents/:id
// @desc    Update general incident fields
// @access  Private (admin, manager, engineer - not viewer)
router.patch("/:id", authorize("admin", "manager", "engineer"), updateIncident);

// @route   PATCH /api/incidents/:id/status
// @desc    Update incident status
// @access  Private (admin, manager, engineer - not viewer, per RBAC §3)
router.patch("/:id/status", authorize("admin", "manager", "engineer"), updateIncidentStatus);

// @route   PATCH /api/incidents/:id/assign
// @desc    Assign or reassign an incident
// @access  Private (admin, manager only, per RBAC §3)
router.patch("/:id/assign", authorize("admin", "manager"), assignIncident);

// @route   DELETE /api/incidents/:id
// @desc    Delete an incident
// @access  Private (admin, manager only, per RBAC §3)
router.delete("/:id", authorize("admin", "manager"), deleteIncident);

module.exports = router;