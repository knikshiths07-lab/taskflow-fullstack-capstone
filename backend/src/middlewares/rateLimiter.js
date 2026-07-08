const rateLimit = require("express-rate-limit");

/**
 * Slows down brute-force attempts against authentication endpoints.
 * Disabled in the test environment so the test suite isn't throttled.
 */
const authLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: process.env.NODE_ENV === "test" ? 0 : Number(process.env.RATE_LIMIT_MAX) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests from this IP. Please try again later.",
  },
  skip: () => process.env.NODE_ENV === "test",
});

module.exports = { authLimiter };
