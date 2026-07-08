const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { verifyAccessToken } = require("../utils/jwt");
const User = require("../models/User");

/**
 * Protects a route: requires a valid "Authorization: Bearer <token>" header.
 * On success, attaches the authenticated user document to req.user.
 */
const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new ApiError(401, "Not authorized. No token provided.");
  }

  const token = authHeader.split(" ")[1];

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    throw new ApiError(401, "Not authorized. Invalid or expired token.");
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new ApiError(401, "Not authorized. User no longer exists.");
  }

  req.user = user;
  next();
});

/**
 * Restricts a route to specific roles. Must be used after `protect`.
 * Usage: router.delete("/:id", protect, authorize("admin"), handler)
 */
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new ApiError(403, "Forbidden. Insufficient permissions."));
  }
  next();
};

module.exports = { protect, authorize };
