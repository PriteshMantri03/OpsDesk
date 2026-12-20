const express = require("express");
const { rateLimit } = require("express-rate-limit");
const { registerUser, loginUser } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

const createAuthLimiter = () =>
    rateLimit({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 15,
        standardHeaders: true,
        legacyHeaders: false,
        message: {
            success: false,
            message: "Too many authentication attempts, please try again later",
        },
    });

const registerLimiter = createAuthLimiter();
const loginLimiter = createAuthLimiter();

// @route   POST /api/auth/register
router.post("/register", registerLimiter, registerUser);

// @route   POST /api/auth/login
router.post("/login", loginLimiter, loginUser);

// @route   GET /api/auth/me
// @desc    Get currently authenticated user's profile
// @access  Private (requires valid JWT)
router.get("/me", protect, (req, res) => {
    res.status(200).json({
        success: true,
        user: {
            id: req.user._id,
            firstName: req.user.firstName,
            lastName: req.user.lastName,
            email: req.user.email,
            role: req.user.role,
        },
    });
});

module.exports = router;