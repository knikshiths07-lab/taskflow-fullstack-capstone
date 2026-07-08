const logger = require("../config/logger");
const ApiError = require("../utils/ApiError");
const { captureException } = require("../config/sentry");

/**
 * Converts any thrown/forwarded error into a consistent JSON shape
 * and picks a sensible HTTP status code. Handles common Mongoose
 * errors (validation, duplicate key, invalid ObjectId) explicitly.
 * Must be registered LAST in the middleware chain.
 */
const errorHandler = (err, req, res, next) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    let statusCode = error.statusCode || 500;
    let message = error.message || "Internal Server Error";

    // Mongoose validation error
    if (error.name === "ValidationError") {
      statusCode = 400;
      message = Object.values(error.errors)
        .map((val) => val.message)
        .join(", ");
    }

    // Mongoose duplicate key error
    if (error.code === 11000) {
      statusCode = 409;
      const field = Object.keys(error.keyValue || {})[0];
      message = `Duplicate value for field: ${field}`;
    }

    // Mongoose invalid ObjectId
    if (error.name === "CastError") {
      statusCode = 400;
      message = `Invalid value for field: ${error.path}`;
    }

    // JWT errors
    if (error.name === "JsonWebTokenError") {
      statusCode = 401;
      message = "Invalid token";
    }
    if (error.name === "TokenExpiredError") {
      statusCode = 401;
      message = "Token expired";
    }

    error = new ApiError(statusCode, message, false, error.stack);
  }

  const statusCode = error.statusCode || 500;

  if (statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} - ${error.message}`);
    captureException(error);
  } else {
    logger.warn(`${req.method} ${req.originalUrl} - ${error.message}`);
  }

  res.status(statusCode).json({
    success: false,
    message: error.message,
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  });
};

/**
 * Catches requests to routes that don't exist and forwards a 404
 * ApiError into the centralized error handler above.
 */
const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

module.exports = { errorHandler, notFound };
