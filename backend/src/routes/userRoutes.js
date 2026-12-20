const express = require("express");
const {
    getUsers,
    getUserById,
    updateUserRole,
    deactivateUser,
    reactivateUser,
} = require("../controllers/userController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// All user routes require authentication
router.use(protect);

// @route   GET /api/users
// @desc    Get all users (dropdowns, admin management)
// @access  Private (all authenticated roles)
router.get("/", getUsers);

// @route   GET /api/users/:id
// @desc    Get a single user by ID
// @access  Private (all authenticated roles)
router.get("/:id", getUserById);

// @route   PATCH /api/users/:id/role
// @desc    Change a user's role
// @access  Private (admin only)
router.patch("/:id/role", authorize("admin"), updateUserRole);

// @route   PATCH /api/users/:id/deactivate
// @desc    Deactivate a user
// @access  Private (admin only)
router.patch("/:id/deactivate", authorize("admin"), deactivateUser);

// @route   PATCH /api/users/:id/reactivate
// @desc    Reactivate a user
// @access  Private (admin only)
router.patch("/:id/reactivate", authorize("admin"), reactivateUser);

module.exports = router;