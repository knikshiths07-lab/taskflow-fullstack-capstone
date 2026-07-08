/**
 * Wraps an async Express route handler so that any rejected promise
 * is forwarded to next(), letting the centralized error handler deal
 * with it instead of requiring try/catch in every controller.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
