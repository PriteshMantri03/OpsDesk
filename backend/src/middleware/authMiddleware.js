const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * Protects routes by verifying the JWT sent in the Authorization header.
 * Expected header format: "Authorization: Bearer <token>"
 * On success, attaches the authenticated user (minus password) to req.user.
 */
const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Not authorized, no token provided",
            });
        }

        const token = authHeader.replace("Bearer ", "");

        // Verify token signature and expiry
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Fetch fresh user data (excluding password) so we always have
        // up-to-date role/isActive status, not just what's in the token
        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Not authorized, user no longer exists",
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Account is deactivated",
            });
        }

        req.user = user;
        return next();
    } catch (error) {
        // Differentiate common JWT failure modes for clearer client-side handling
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Session expired, please log in again",
            });
        }

        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({
                success: false,
                message: "Invalid token",
            });
        }

        return res.status(401).json({
            success: false,
            message: "Not authorized",
        });
    }
};

/**
 * Restricts access to specific roles. Must be used AFTER protect,
 * since it relies on req.user being already populated.
 *
 * Usage: router.delete("/:id", protect, authorize("admin", "manager"), deleteIncident)
 */
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Not authorized, no user found on request",
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied, not permitted to perform this action`,
            });
        }

        next();
    };
};

module.exports = { protect, authorize };