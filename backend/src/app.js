const authRoutes = require("./routes/authRoutes");
const incidentRoutes = require("./routes/incidentRoutes");
const teamRoutes = require("./routes/teamRoutes");
const commentRoutes = require("./routes/commentRoutes");
const userRoutes = require("./routes/userRoutes");

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const { apiRateLimiter, writeRateLimiter } = require("./middleware/rateLimitMiddleware");

/**
 * app.js
 *
 * Configures the Express application: global middleware, API routes,
 * health check, 404 handler, and centralized error handling.
 */

const app = express();

// --- Global Middleware ---

app.use(helmet());

// Enable CORS so the frontend (served from a different origin during
// development) can communicate with this API.
app.use(
    cors({
        origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
        credentials: true,
    })
);

// Parse incoming JSON request bodies with a safe size limit.
app.use(express.json({ limit: "1mb" }));

// Parse cookies on incoming requests.
app.use(cookieParser());

app.use("/api", apiRateLimiter);
app.use("/api", writeRateLimiter);

app.use("/api/auth", authRoutes);

app.use("/api/incidents", incidentRoutes);

app.use("/api/teams", teamRoutes);

app.use("/api", commentRoutes);

app.use("/api/users", userRoutes);

// --- Health Check ---

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Incidex Backend Running 🚀",
    });
});

// --- 404 Handler ---

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
    });
});

// --- Global Error Handler ---

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON payload",
        });
    }

    console.error("Unhandled error:", err);
    return res.status(err.status || 500).json({
        success: false,
        message: "Internal server error",
    });
});

module.exports = app;