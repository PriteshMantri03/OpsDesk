const jwt = require("jsonwebtoken");

/**
 * Generates a signed JWT containing the user's id and role.
 * Role is included so downstream middleware can do RBAC checks
 * without hitting the database on every request.
 */
const generateToken = (userId, role) => {
    return jwt.sign(
        { id: userId, role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );
};

module.exports = generateToken;