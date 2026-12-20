/**
 * Centralized enum-like constants shared across models/controllers,
 * so role values are defined once and never drift out of sync between
 * the User schema and controller-level validation.
 */

const USER_ROLES = ["admin", "manager", "engineer", "viewer"];

module.exports = { USER_ROLES };