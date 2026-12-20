const { rateLimit } = require("express-rate-limit");

const getPositiveLimit = (value, fallback) => {
    const parsed = Number(value);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const skipSafeMethods = (req) => ["GET", "HEAD", "OPTIONS"].includes(req.method);

const createLimiter = (max, message, skip) =>
    rateLimit({
        windowMs: 15 * 60 * 1000,
        max,
        skip,
        standardHeaders: true,
        legacyHeaders: false,
        message: {
            success: false,
            message,
        },
    });

const apiRateLimiter = createLimiter(
    getPositiveLimit(process.env.API_RATE_LIMIT_MAX, 600),
    "Too many API requests, please try again later"
);

const writeRateLimiter = createLimiter(
    getPositiveLimit(process.env.API_WRITE_RATE_LIMIT_MAX, 120),
    "Too many write requests, please try again later",
    skipSafeMethods
);

module.exports = { apiRateLimiter, writeRateLimiter };
