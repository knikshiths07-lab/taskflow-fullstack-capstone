const { validationResult } = require("express-validator");
const ApiError = require("../utils/ApiError");

/**
 * Runs after an array of express-validator checks on a route.
 * Collects any validation errors and forwards a single 400 ApiError
 * with a readable, combined message.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const message = errors
      .array()
      .map((e) => `${e.path}: ${e.msg}`)
      .join("; ");
    return next(new ApiError(400, message));
  }

  next();
};

module.exports = validate;
