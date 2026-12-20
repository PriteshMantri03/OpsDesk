const mongoose = require("mongoose");
const User = require("../models/User");
const { USER_ROLES } = require("../utils/constants");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * @route   GET /api/users
 * @desc    Get all users (for assignee/member dropdowns, admin user management)
 * @access  Private (all authenticated roles - needed for dropdowns across the app)
 */
const getUsers = async (req, res) => {
    try {
        const { role, isActive } = req.query;

        const filter = {};
        if (role) filter.role = role;
        if (isActive !== undefined) filter.isActive = isActive === "true";

        const userProjection = req.user.role === "admin"
            ? "_id firstName lastName email role isActive"
            : "_id firstName lastName";
        const users = await User.find(filter)
            .select(userProjection)
            .sort({ firstName: 1, lastName: 1 });

        res.status(200).json({
            success: true,
            count: users.length,
            users,
        });
    } catch (error) {
        console.error("getUsers error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   GET /api/users/:id
 * @desc    Get a single user by ID
 * @access  Private (all authenticated roles)
 */
const getUserById = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
        }

        const userProjection = req.user.role === "admin"
            ? "_id firstName lastName email role isActive team"
            : "_id firstName lastName";
        const user = await User.findById(req.params.id)
            .select(userProjection)
            .populate("team", "name");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        res.status(200).json({
            success: true,
            user,
        });
    } catch (error) {
        console.error("getUserById error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   PATCH /api/users/:id/role
 * @desc    Change a user's role
 * @access  Private (admin only)
 */
const updateUserRole = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
        }

        const { role } = req.body;

        if (!role || !USER_ROLES.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid role",
            });
        }

        // Prevent an admin from accidentally demoting themselves and
        // locking themselves out of admin-only actions
        if (req.params.id === req.user._id.toString() && role !== "admin") {
            return res.status(400).json({
                success: false,
                message: "You cannot change your own role away from admin",
            });
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (user.role === role) {
            return res.status(400).json({
                success: false,
                message: `User already has the role '${role}'`,
            });
        }

        user.role = role;
        await user.save();

        res.status(200).json({
            success: true,
            message: "User role updated successfully",
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        console.error("updateUserRole error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   PATCH /api/users/:id/deactivate
 * @desc    Deactivate a user (soft - preserves record for audit/history)
 * @access  Private (admin only)
 */
const deactivateUser = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
        }

        if (req.params.id === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot deactivate your own account",
            });
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (!user.isActive) {
            return res.status(400).json({
                success: false,
                message: "User is already deactivated",
            });
        }

        user.isActive = false;
        await user.save();

        res.status(200).json({
            success: true,
            message: "User deactivated successfully",
        });
    } catch (error) {
        console.error("deactivateUser error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

/**
 * @route   PATCH /api/users/:id/reactivate
 * @desc    Reactivate a previously deactivated user
 * @access  Private (admin only)
 */
const reactivateUser = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (user.isActive) {
            return res.status(400).json({
                success: false,
                message: "User is already active",
            });
        }

        user.isActive = true;
        await user.save();

        res.status(200).json({
            success: true,
            message: "User reactivated successfully",
        });
    } catch (error) {
        console.error("reactivateUser error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

module.exports = {
    getUsers,
    getUserById,
    updateUserRole,
    deactivateUser,
    reactivateUser,
};