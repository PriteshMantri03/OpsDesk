const User = require("../models/User");
const generateToken = require("../utils/generateToken");

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
const registerUser = async (req, res) => {
    try {
        const { firstName, lastName, email, password } = req.body || {};
        // Note: role is intentionally NOT taken from req.body.
        // Public registration always defaults to the schema's "engineer" role.

        const normalizedFirstName = typeof firstName === "string" ? firstName.trim() : "";
        const normalizedLastName = typeof lastName === "string" ? lastName.trim() : "";
        const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

        if (!normalizedFirstName || !normalizedLastName || !normalizedEmail || !password || typeof password !== "string") {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields",
            });
        }

        if (!EMAIL_REGEX.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email",
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long",
            });
        }

        // Prevent duplicate accounts
        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists with this email",
            });
        }

        // Password gets hashed automatically via the pre("save") hook on User
        const user = await User.create({
            firstName: normalizedFirstName,
            lastName: normalizedLastName,
            email: normalizedEmail,
            password,
            // role omitted - schema default ("engineer") applies
        });

        const token = generateToken(user._id, user.role);

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            token,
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
                message: Object.values(error.errors)[0]?.message || "Validation failed",
            });
        }
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "User already exists with this email",
            });
        }

        console.error("registerUser error:", error);
        res.status(500).json({
            success: false,
            message: "Something went wrong during registration",
        });
    }
};

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and return a token
 * @access  Public
 */
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body || {};
        const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

        if (!normalizedEmail || !password || typeof password !== "string") {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password",
            });
        }

        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Account is deactivated",
            });
        }

        // Track last login timestamp
        user.lastLogin = new Date();
        await user.save();

        const token = generateToken(user._id, user.role);

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        console.error("loginUser error:", error);
        res.status(500).json({
            success: false,
            message: "Something went wrong during login",
        });
    }
};

module.exports = { registerUser, loginUser };